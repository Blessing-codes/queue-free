"use client";

// =============================================================
// ReportsContext: shares the list of queue reports with the whole app.
//
// Why a Context: the dashboard, the sidebar, "My reports" and (in
// Stage 4) the report dialog all need the same reports. Instead of
// passing them through every component as props, ReportsProvider
// holds them once, and any component can read them with useReports().
// When a report is added, every component using it updates instantly.
// =============================================================

import { createContext, useContext, useEffect, useState } from "react";
import {
  ensureSignedIn,
  fetchReports,
  createReport,
  updateReport,
  deleteReport,
  subscribeToReportChanges,
} from "@/lib/reportsApi";
import { LEVEL_MINUTES } from "@/lib/queue";

const ReportsContext = createContext(null);

// Signs in (anonymously) and loads the reports, in that order.
async function loadFromDatabase() {
  const userId = await ensureSignedIn();
  const reports = await fetchReports();
  return { userId, reports };
}

// Puts a report at the top of the list, replacing any older copy with
// the same id. Needed because our own new report can arrive twice:
// once from addReport() and once from the live update.
function addOrReplace(list, report) {
  const others = list.filter((existing) => existing.id !== report.id);
  return [report, ...others];
}

export function ReportsProvider({ children }) {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [userId, setUserId] = useState(null);
  // Changing this number makes the effect below run again (used by "Try again").
  const [loadAttempt, setLoadAttempt] = useState(0);

  // READ: load the reports when the app opens (and on "Try again").
  useEffect(() => {
    // If the component goes away before loading finishes, ignore the result.
    let cancelled = false;

    loadFromDatabase()
      .then((result) => {
        if (cancelled) return;
        setUserId(result.userId);
        setReports(result.reports);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Could not load reports:", error);
        setErrorMessage(error.message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  // LIVE UPDATES: once loaded, listen for reports from everyone else.
  useEffect(() => {
    if (status !== "ready") return;

    const stopListening = subscribeToReportChanges({
      onInsert: (report) => setReports((current) => addOrReplace(current, report)),
      onUpdate: (report) =>
        setReports((current) =>
          current.map((existing) => (existing.id === report.id ? report : existing))
        ),
      onDelete: (reportId) =>
        setReports((current) => current.filter((existing) => existing.id !== reportId)),
    });

    // Stop listening if the app closes or reloads the data.
    return stopListening;
  }, [status]);

  function retry() {
    setStatus("loading");
    setLoadAttempt(loadAttempt + 1);
  }

  // CREATE. level is "short" | "moderate" | "long".
  async function addReport(placeId, level) {
    const newReport = await createReport(placeId, LEVEL_MINUTES[level]);
    // Newest first, like the list from the database.
    setReports((current) => addOrReplace(current, newReport));
    return newReport;
  }

  // UPDATE: change the level of one of your reports.
  async function editReport(reportId, level) {
    const updated = await updateReport(reportId, LEVEL_MINUTES[level]);
    setReports((current) =>
      current.map((report) => (report.id === reportId ? updated : report))
    );
  }

  // DELETE one of your reports.
  async function removeReport(reportId) {
    await deleteReport(reportId);
    setReports((current) => current.filter((report) => report.id !== reportId));
  }

  const value = {
    reports,
    status,
    errorMessage,
    userId,
    retry,
    addReport,
    editReport,
    removeReport,
  };

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

// Any component inside ReportsProvider can call useReports().
export function useReports() {
  const context = useContext(ReportsContext);
  if (context === null) {
    throw new Error("useReports() must be used inside <ReportsProvider>.");
  }
  return context;
}
