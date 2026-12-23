// SAMPLE DATA – fake queue reports so the dashboard has something to show
// before real reports exist. In Stage 3 real, stored reports replace this.
//
// A report looks like this (the same shape real reports will use):
//   { id, placeId, waitMinutes, createdAt }
//   createdAt is a timestamp in milliseconds (like Date.now()).
//
// Report times must be relative to "now", or they would all be stale by
// tomorrow. So instead of fixed dates we describe reports as
// "N minutes ago" / "N days ago", and createSampleReports(now) turns
// that into real timestamps when the page loads.

// Recent reports for each place: how many minutes ago, and the wait.
// Places missing from this list have no recent reports.
const recentReports = {
  "ecobank-ridge": [
    { minutesAgo: 3, waitMinutes: 10 },
    { minutesAgo: 12, waitMinutes: 8 },
    { minutesAgo: 25, waitMinutes: 12 },
    { minutesAgo: 40, waitMinutes: 10 },
  ],
  "ridge-hospital-opd": [
    { minutesAgo: 5, waitMinutes: 30 },
    { minutesAgo: 15, waitMinutes: 35 },
    { minutesAgo: 28, waitMinutes: 25 },
  ],
  // Only one report, and it is over 45 minutes old ("getting old").
  "fidelity-bank-osu": [{ minutesAgo: 52, waitMinutes: 10 }],
  "gcb-high-street": [
    { minutesAgo: 6, waitMinutes: 55 },
    { minutesAgo: 18, waitMinutes: 50 },
    { minutesAgo: 35, waitMinutes: 65 },
  ],
  "passport-office-accra": [
    { minutesAgo: 10, waitMinutes: 35 },
    { minutesAgo: 27, waitMinutes: 45 },
  ],
  "nia-ghana-card-accra": [
    { minutesAgo: 7, waitMinutes: 12 },
    { minutesAgo: 19, waitMinutes: 9 },
  ],
  "korle-bu-opd": [
    { minutesAgo: 2, waitMinutes: 90 },
    { minutesAgo: 9, waitMinutes: 80 },
    { minutesAgo: 20, waitMinutes: 75 },
    { minutesAgo: 31, waitMinutes: 85 },
    { minutesAgo: 44, waitMinutes: 70 },
  ],
  "ecg-kaneshie": [
    { minutesAgo: 8, waitMinutes: 20 },
    { minutesAgo: 22, waitMinutes: 15 },
  ],
  "dvla-accra": [
    { minutesAgo: 4, waitMinutes: 75 },
    { minutesAgo: 16, waitMinutes: 80 },
    { minutesAgo: 30, waitMinutes: 70 },
  ],
  // This report is 3 hours old, so it is ignored for the live wait.
  "ecg-madina": [{ minutesAgo: 180, waitMinutes: 40 }],
};

// The usual wait (minutes) at each opening hour, used to fake a past week
// of reports. Keys are hours on the 24-hour clock (14 = 2 PM).
const typicalWaitByHour = {
  "ecobank-ridge": { 8: 25, 9: 40, 10: 45, 11: 35, 12: 30, 13: 20, 14: 10, 15: 20, 16: 30 },
  "ridge-hospital-opd": { 8: 60, 9: 55, 10: 50, 11: 45, 12: 40, 13: 35, 14: 30, 15: 25, 16: 15 },
  "fidelity-bank-osu": { 8: 15, 9: 25, 10: 30, 11: 20, 12: 25, 13: 15, 14: 10, 15: 8, 16: 20 },
  "gcb-high-street": { 8: 50, 9: 70, 10: 75, 11: 60, 12: 55, 13: 45, 14: 40, 15: 30, 16: 45 },
  "passport-office-accra": { 8: 70, 9: 65, 10: 55, 11: 45, 12: 40, 13: 30, 14: 35, 15: 40, 16: 50 },
  "nia-ghana-card-accra": { 8: 30, 9: 35, 10: 25, 11: 20, 12: 15, 13: 10, 14: 12, 15: 18, 16: 25 },
  "korle-bu-opd": { 8: 120, 9: 110, 10: 100, 11: 90, 12: 85, 13: 80, 14: 70, 15: 60, 16: 75 },
  "ecg-kaneshie": { 8: 35, 9: 30, 10: 20, 11: 12, 12: 20, 13: 25, 14: 30, 15: 25, 16: 35 },
  "dvla-accra": { 8: 90, 9: 85, 10: 80, 11: 70, 12: 60, 13: 45, 14: 55, 15: 65, 16: 70 },
  "ecg-madina": { 8: 40, 9: 35, 10: 30, 11: 25, 12: 30, 13: 20, 14: 25, 15: 30, 16: 35 },
};

const MINUTE_IN_MS = 60 * 1000;
const DAYS_OF_HISTORY = 7;

// Builds the full list of sample reports, with timestamps worked out from `now`.
export function createSampleReports(now) {
  const reports = [];

  // 1. Recent reports ("3 minutes ago" → a real timestamp).
  for (const placeId in recentReports) {
    recentReports[placeId].forEach((sample, index) => {
      reports.push({
        id: `${placeId}-recent-${index}`,
        placeId: placeId,
        waitMinutes: sample.waitMinutes,
        createdAt: now - sample.minutesAgo * MINUTE_IN_MS,
      });
    });
  }

  // 2. One report per opening hour for each of the past 7 days.
  for (const placeId in typicalWaitByHour) {
    const waits = typicalWaitByHour[placeId];

    for (let daysAgo = 1; daysAgo <= DAYS_OF_HISTORY; daysAgo++) {
      for (const hourText in waits) {
        const hour = Number(hourText);

        // Set the date to "daysAgo days ago, at hour:30".
        const reportTime = new Date(now);
        reportTime.setDate(reportTime.getDate() - daysAgo);
        reportTime.setHours(hour, 30, 0, 0);

        reports.push({
          id: `${placeId}-history-${daysAgo}-${hour}`,
          placeId: placeId,
          waitMinutes: waits[hour] + smallVariation(daysAgo, hour),
          createdAt: reportTime.getTime(),
        });
      }
    }
  }

  return reports;
}

// Adds -3 to +3 minutes so every day isn't identical. We avoid
// Math.random() so the sample data is the same every time we demo it.
function smallVariation(daysAgo, hour) {
  return ((daysAgo * 5 + hour) % 7) - 3;
}
