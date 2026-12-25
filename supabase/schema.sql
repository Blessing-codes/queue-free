-- =============================================================
-- Queue-Free database setup. Run ONCE in Supabase:
--   Dashboard → SQL Editor → New query → paste this file → Run
-- =============================================================

-- One row per queue report.
create table if not exists public.reports (
  id            uuid primary key default gen_random_uuid(),
  -- Matches an id in src/data/places.js, e.g. 'ecobank-ridge'.
  place_id      text not null check (char_length(place_id) between 1 and 100),
  wait_minutes  integer not null check (wait_minutes between 1 and 300),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz,
  -- Who sent it. Filled in automatically with the (anonymous) user's id.
  -- Sample rows from seed.sql have no reporter.
  reporter_id   uuid default auth.uid() references auth.users (id) on delete set null,
  -- true for rows created by seed.sql, so they can be removed and re-made.
  is_sample     boolean not null default false
);

-- Makes "reports from the last N days" queries fast.
create index if not exists reports_created_at_idx on public.reports (created_at desc);

-- -------------------------------------------------------------
-- Row Level Security (RLS): the database itself checks every request,
-- so nobody can change someone else's report, even by calling the
-- API directly from the browser console.
-- -------------------------------------------------------------
alter table public.reports enable row level security;

-- Table permissions: which roles may even try each action.
-- The policies below then decide WHICH rows each user may touch.
--   anon          = browser not signed in
--   authenticated = signed in, including anonymous sign-ins
-- Start from nothing: Supabase's defaults differ between projects and
-- can include TRUNCATE (empty the table), which ignores the policies.
revoke all on public.reports from anon, authenticated;
grant select on public.reports to anon, authenticated;
grant insert, delete on public.reports to authenticated;

-- Everyone (signed in or not) can READ all reports.
drop policy if exists "Anyone can read reports" on public.reports;
create policy "Anyone can read reports"
  on public.reports for select
  to anon, authenticated
  using (true);

-- Signed-in users (including anonymous ones) can CREATE reports,
-- but only in their own name.
drop policy if exists "Users create their own reports" on public.reports;
create policy "Users create their own reports"
  on public.reports for insert
  to authenticated
  with check (reporter_id = auth.uid() and is_sample = false);

-- Users can UPDATE only their own reports...
drop policy if exists "Users update their own reports" on public.reports;
create policy "Users update their own reports"
  on public.reports for update
  to authenticated
  using (reporter_id = auth.uid())
  with check (reporter_id = auth.uid());

-- ...and only the wait time (not the place, owner or time of the report).
revoke update on public.reports from anon, authenticated;
grant update (wait_minutes, updated_at) on public.reports to authenticated;

-- Users can DELETE only their own reports.
drop policy if exists "Users delete their own reports" on public.reports;
create policy "Users delete their own reports"
  on public.reports for delete
  to authenticated
  using (reporter_id = auth.uid());

-- -------------------------------------------------------------
-- Live updates (Stage 4): send changes to the reports table to every
-- open browser through Supabase Realtime. Realtime still obeys the
-- "Anyone can read reports" policy above.
-- The "if not exists" check makes this safe to run more than once.
-- -------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reports'
  ) then
    alter publication supabase_realtime add table public.reports;
  end if;
end $$;
