// =============================================================
// Every database call for queue reports lives in this file:
// Create, Read, Update and Delete (CRUD).
// Components never talk to Supabase directly; they go through
// ReportsContext, which calls these functions.
// =============================================================
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { MINUTE_IN_MS } from "./time";

// We load the last 8 days: enough for the "quietest hour" (a week of
// history) without loading everything ever reported. Supabase returns
// at most 1000 rows per request by default, so we ask for the newest
// first: if the limit is ever reached, only the oldest are left out.
const HISTORY_DAYS = 8;
const COLUMNS = "id, place_id, wait_minutes, created_at, updated_at, reporter_id";

// The database uses snake_case names and text dates; the rest of the
// app uses camelCase and millisecond timestamps (like Date.now()).
// This converts one database row into the shape the app uses.
function fromDatabaseRow(row) {
  return {
    id: row.id,
    placeId: row.place_id,
    waitMinutes: row.wait_minutes,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : null,
    reporterId: row.reporter_id,
  };
}

function checkConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase is not set up yet. Copy .env.example to .env.local and add your project's URL and publishable key."
    );
  }
}

// Makes sure this browser has a user id, so we know which reports are
// "yours". Uses Supabase anonymous sign-in: no email or password.
// Supabase remembers the session in the browser, so the id stays the
// same when you come back.
export async function ensureSignedIn() {
  checkConfigured();

  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session) {
    return sessionData.session.user.id;
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data.user.id;
}

// READ: all reports from the last HISTORY_DAYS days, newest first.
export async function fetchReports() {
  checkConfigured();

  const since = new Date(Date.now() - HISTORY_DAYS * 24 * 60 * MINUTE_IN_MS);
  const { data, error } = await supabase
    .from("reports")
    .select(COLUMNS)
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map(fromDatabaseRow);
}

// CREATE: a new report. The database fills in id, created_at and
// reporter_id (the signed-in user) by itself.
export async function createReport(placeId, waitMinutes) {
  checkConfigured();

  const { data, error } = await supabase
    .from("reports")
    .insert({ place_id: placeId, wait_minutes: waitMinutes })
    .select(COLUMNS)
    .single();

  if (error) throw error;
  return fromDatabaseRow(data);
}

// UPDATE: change the wait time of one of your own reports.
// The database rejects changes to other people's reports (RLS).
export async function updateReport(reportId, waitMinutes) {
  checkConfigured();

  const { data, error } = await supabase
    .from("reports")
    .update({ wait_minutes: waitMinutes, updated_at: new Date().toISOString() })
    .eq("id", reportId)
    .select(COLUMNS)
    .single();

  if (error) throw error;
  return fromDatabaseRow(data);
}

// DELETE: remove one of your own reports.
export async function deleteReport(reportId) {
  checkConfigured();

  // .select() returns the deleted rows, so we can tell if anything was deleted.
  // (If the report isn't yours, RLS deletes nothing rather than giving an error.)
  const { data, error } = await supabase
    .from("reports")
    .delete()
    .eq("id", reportId)
    .select("id");

  if (error) throw error;
  if (data.length === 0) {
    throw new Error("That report could not be deleted. It may already be gone.");
  }
}

// LIVE UPDATES: Supabase Realtime tells us whenever ANYONE adds, edits
// or deletes a report, so every open screen updates without a refresh.
// (Needs the reports table added to Realtime: see supabase/schema.sql.)
//   handlers – { onInsert(report), onUpdate(report), onDelete(reportId) }
// Returns a function that stops listening.
export function subscribeToReportChanges(handlers) {
  if (!isSupabaseConfigured) return () => {};

  const channel = supabase
    .channel("reports-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "reports" },
      (payload) => {
        if (payload.eventType === "INSERT") {
          handlers.onInsert(fromDatabaseRow(payload.new));
        } else if (payload.eventType === "UPDATE") {
          handlers.onUpdate(fromDatabaseRow(payload.new));
        } else if (payload.eventType === "DELETE") {
          // For deletes, Supabase only sends the id of the removed row.
          handlers.onDelete(payload.old.id);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
