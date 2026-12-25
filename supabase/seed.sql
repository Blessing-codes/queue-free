-- =============================================================
-- SAMPLE DATA for Queue-Free. Run in Supabase SQL Editor after schema.sql.
--
-- Safe to run again at any time: it deletes the old sample rows first
-- and makes new ones relative to NOW. Run it on the morning of the demo
-- so the "live" reports are fresh and the past week is the right week.
-- Real reports (is_sample = false) are never touched.
--
-- Times are in UTC. Ghana is on GMT (UTC+0), so hours match local time.
-- =============================================================

delete from public.reports where is_sample = true;

-- 1. A past week of history: one report per opening hour (8 AM to 4 PM)
--    per day, based on each place's usual waits. This feeds the
--    "quietest hour" calculation and the hourly bars.
with typical_waits (place_id, waits_from_8am) as (
  values
    --                         8   9  10  11  12   1   2   3   4  (hour)
    ('ecobank-ridge',         array[ 25, 40, 45, 35, 30, 20, 10, 20, 30]),
    ('ridge-hospital-opd',    array[ 60, 55, 50, 45, 40, 35, 30, 25, 15]),
    ('fidelity-bank-osu',     array[ 15, 25, 30, 20, 25, 15, 10,  8, 20]),
    ('gcb-high-street',       array[ 50, 70, 75, 60, 55, 45, 40, 30, 45]),
    ('passport-office-accra', array[ 70, 65, 55, 45, 40, 30, 35, 40, 50]),
    ('nia-ghana-card-accra',  array[ 30, 35, 25, 20, 15, 10, 12, 18, 25]),
    ('korle-bu-opd',          array[120,110,100, 90, 85, 80, 70, 60, 75]),
    ('ecg-kaneshie',          array[ 35, 30, 20, 12, 20, 25, 30, 25, 35]),
    ('dvla-accra',            array[ 90, 85, 80, 70, 60, 45, 55, 65, 70]),
    ('ecg-madina',            array[ 40, 35, 30, 25, 30, 20, 25, 30, 35])
),
-- Turn each array into one row per hour: slot 1 → 8 AM, 2 → 9 AM, ...
-- (::int because "with ordinality" counts in bigint, and make_interval
-- below only accepts int.)
hourly as (
  select place_id, wait, (slot + 7)::int as hour_of_day
  from typical_waits,
       unnest(waits_from_8am) with ordinality as w(wait, slot)
)
insert into public.reports (place_id, wait_minutes, created_at, is_sample, reporter_id)
select
  place_id,
  -- add -3 to +3 minutes so each day is a little different
  greatest(1, wait + ((days_ago * 5 + hour_of_day) % 7) - 3),
  -- "days_ago days ago, at hour_of_day:30"
  date_trunc('day', now())
    - make_interval(days => days_ago)
    + make_interval(hours => hour_of_day, mins => 30),
  true,
  null
from hourly
cross join generate_series(1, 7) as days_ago;

-- 2. Recent reports, so the dashboard has live wait times right away.
--    They count as "live" for 2 hours after you run this file.
insert into public.reports (place_id, wait_minutes, created_at, is_sample, reporter_id)
select place_id, wait, now() - make_interval(mins => minutes_ago), true, null
from (
  values
    ('ecobank-ridge',          3, 10), ('ecobank-ridge',         12,  8),
    ('ecobank-ridge',         25, 12), ('ecobank-ridge',         40, 10),
    ('ridge-hospital-opd',     5, 30), ('ridge-hospital-opd',    15, 35),
    ('ridge-hospital-opd',    28, 25),
    ('fidelity-bank-osu',     52, 10),  -- one old report: shows "getting old"
    ('gcb-high-street',        6, 55), ('gcb-high-street',       18, 50),
    ('gcb-high-street',       35, 65),
    ('passport-office-accra', 10, 35), ('passport-office-accra', 27, 45),
    ('nia-ghana-card-accra',   7, 12), ('nia-ghana-card-accra',  19,  9),
    ('korle-bu-opd',           2, 90), ('korle-bu-opd',           9, 80),
    ('korle-bu-opd',          20, 75), ('korle-bu-opd',          31, 85),
    ('korle-bu-opd',          44, 70),
    ('ecg-kaneshie',           8, 20), ('ecg-kaneshie',          22, 15),
    ('dvla-accra',             4, 75), ('dvla-accra',            16, 80),
    ('dvla-accra',            30, 70),
    ('ecg-madina',           180, 40)   -- 3 hours old: ignored as stale
) as recent (place_id, minutes_ago, wait);
