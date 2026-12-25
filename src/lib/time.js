// Small helpers for showing times in a friendly way.

export const MINUTE_IN_MS = 60 * 1000;

// 14 → "2 PM", 9 → "9 AM", 12 → "12 PM", 0 → "12 AM"
export function formatHour(hour) {
  const suffix = hour < 12 ? "AM" : "PM";
  let hourOnClock = hour % 12;
  if (hourOnClock === 0) hourOnClock = 12;
  return `${hourOnClock} ${suffix}`;
}

// Short form for small screens: 14 → "2p", 9 → "9a", 12 → "12p".
export function formatShortHour(hour) {
  const suffix = hour < 12 ? "a" : "p";
  let hourOnClock = hour % 12;
  if (hourOnClock === 0) hourOnClock = 12;
  return `${hourOnClock}${suffix}`;
}

// How long ago a timestamp was: "just now", "5 min ago", "2 h ago".
export function formatTimeAgo(timestamp, now) {
  const minutesAgo = Math.floor((now - timestamp) / MINUTE_IN_MS);

  if (minutesAgo < 1) return "just now";
  if (minutesAgo < 60) return `${minutesAgo} min ago`;

  const hoursAgo = Math.floor(minutesAgo / 60);
  return `${hoursAgo} h ago`;
}

// "Good morning" before noon, "Good afternoon" until 5 PM, then "Good evening".
export function getGreeting(now) {
  const hour = new Date(now).getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// Timestamp for midnight at the start of today.
export function getStartOfDay(now) {
  const midnight = new Date(now);
  midnight.setHours(0, 0, 0, 0);
  return midnight.getTime();
}
