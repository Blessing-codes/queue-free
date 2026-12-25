// =============================================================
// Queue calculations – the "time-based algorithms".
// Rules come from the Design Document, section 11.2.
// All functions are plain JavaScript: they take data in and return
// an answer, and never change the data they are given.
// =============================================================
import { MINUTE_IN_MS, getStartOfDay } from "./time";

// Reports older than this are ignored when working out the live wait.
export const LIVE_WINDOW_MINUTES = 120;

// If the newest report is older than this, the card is faded
// and marked "getting old".
export const GETTING_OLD_MINUTES = 45;

// The three queue levels, with the words and ranges shown to users.
export const LEVELS = {
  short: { label: "Short", range: "Under 15 minutes" },
  moderate: { label: "Moderate", range: "15 to 45 minutes" },
  long: { label: "Long", range: "45 minutes or more" },
};

// The order levels are shown in, and a symbol for each, so a level has
// a shape as well as a colour (✓ short, • moderate, ! long).
export const LEVEL_ORDER = ["short", "moderate", "long"];
export const LEVEL_SYMBOLS = { short: "✓", moderate: "•", long: "!" };

// People report a level (one tap), not an exact number of minutes.
// We store a typical number for each level so that reports can be
// averaged: Short = 10, Moderate = 30, Long = 60 minutes.
// These turn back into the same level with getLevelFromMinutes().
export const LEVEL_MINUTES = {
  short: 10,
  moderate: 30,
  long: 60,
};

// Short is under 15 minutes, Moderate is 15 to 44, Long is 45 or more.
export function getLevelFromMinutes(waitMinutes) {
  if (waitMinutes < 15) return "short";
  if (waitMinutes < 45) return "moderate";
  return "long";
}

// All reports that belong to one place.
export function getReportsForPlace(reports, placeId) {
  return reports.filter((report) => report.placeId === placeId);
}

// Works out a place's live status from its reports.
//   1. Keep only reports from the last 2 hours (older ones are stale).
//   2. Average their wait times.
//   3. Turn the average into a level, and check how fresh the newest report is.
// Returns { hasLiveData: false } when there are no recent reports.
export function getLiveStatus(placeReports, now) {
  const oldestAllowed = now - LIVE_WINDOW_MINUTES * MINUTE_IN_MS;
  const recentReports = placeReports.filter(
    (report) => report.createdAt >= oldestAllowed && report.createdAt <= now
  );

  if (recentReports.length === 0) {
    return { hasLiveData: false, reportCount: 0 };
  }

  let totalMinutes = 0;
  let newestReportTime = 0;
  for (const report of recentReports) {
    totalMinutes += report.waitMinutes;
    if (report.createdAt > newestReportTime) {
      newestReportTime = report.createdAt;
    }
  }

  const averageMinutes = Math.round(totalMinutes / recentReports.length);
  const minutesSinceNewest = (now - newestReportTime) / MINUTE_IN_MS;

  return {
    hasLiveData: true,
    waitMinutes: averageMinutes,
    level: getLevelFromMinutes(averageMinutes),
    reportCount: recentReports.length,
    lastReportedAt: newestReportTime,
    isGettingOld: minutesSinceNewest > GETTING_OLD_MINUTES,
  };
}

// Average wait for each opening hour, using every report the place has.
// Returns a list like [{ hour: 8, averageMinutes: 25 }, ...].
// averageMinutes is null for an hour that has no reports yet.
export function getHourlyAverages(placeReports, openHour, closeHour) {
  const hourlyAverages = [];

  for (let hour = openHour; hour < closeHour; hour++) {
    // Reports made during this hour of the day, on any day.
    const reportsInHour = placeReports.filter(
      (report) => new Date(report.createdAt).getHours() === hour
    );

    let averageMinutes = null;
    if (reportsInHour.length > 0) {
      let totalMinutes = 0;
      for (const report of reportsInHour) {
        totalMinutes += report.waitMinutes;
      }
      averageMinutes = Math.round(totalMinutes / reportsInHour.length);
    }

    hourlyAverages.push({ hour: hour, averageMinutes: averageMinutes });
  }

  return hourlyAverages;
}

// The hour with the lowest average wait, or null if there is no data.
export function getQuietestHour(hourlyAverages) {
  let quietest = null;

  for (const entry of hourlyAverages) {
    if (entry.averageMinutes === null) continue;
    if (quietest === null || entry.averageMinutes < quietest.averageMinutes) {
      quietest = entry;
    }
  }

  return quietest === null ? null : quietest.hour;
}

// Everything the screens show about one place, worked out from its reports.
// Used by both the dashboard cards and the place details page.
// Returns { place, status, hourlyAverages, quietestHour }.
export function summarisePlace(place, reports, now) {
  const placeReports = getReportsForPlace(reports, place.id);
  const hourlyAverages = getHourlyAverages(placeReports, place.openHour, place.closeHour);

  return {
    place: place,
    status: getLiveStatus(placeReports, now),
    hourlyAverages: hourlyAverages,
    quietestHour: getQuietestHour(hourlyAverages),
  };
}

// Numbers for the three summary tiles at the top of the dashboard.
//   placeSummaries – the list built in PlacesDashboard (one per place)
//   reports        – every report, for all places
export function getDashboardSummary(placeSummaries, reports, now) {
  // 1. How many places have a short queue right now.
  let shortQueueCount = 0;
  for (const summary of placeSummaries) {
    if (summary.status.level === "short") shortQueueCount++;
  }

  // 2. Average wait across all reports made since midnight.
  const startOfToday = getStartOfDay(now);
  const reportsToday = reports.filter(
    (report) => report.createdAt >= startOfToday && report.createdAt <= now
  );
  let averageWaitToday = null;
  if (reportsToday.length > 0) {
    let totalMinutes = 0;
    for (const report of reportsToday) {
      totalMinutes += report.waitMinutes;
    }
    averageWaitToday = Math.round(totalMinutes / reportsToday.length);
  }

  // 3. How many reports came in during the last hour.
  const oneHourAgo = now - 60 * MINUTE_IN_MS;
  const reportsLastHour = reports.filter(
    (report) => report.createdAt >= oneHourAgo && report.createdAt <= now
  ).length;

  return { shortQueueCount, averageWaitToday, reportsLastHour };
}
