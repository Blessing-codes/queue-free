"use client";

import { startTransition, useEffect, useState } from "react";

// Gives a component the current time (a timestamp in milliseconds),
// refreshed every minute so "3 min ago" labels and live levels stay right.
//
// It returns null on the very first render. Why: Next.js builds pages
// ahead of time on the server, and the server's "now" would be wrong by
// the time someone opens the page. So we only read the clock in the
// browser, inside useEffect, which runs after the page has loaded.
export default function useNow(refreshEveryMs = 60 * 1000) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    // startTransition is recommended by the Next.js docs here: it stops
    // the screen flashing back to a loading state while it updates.
    startTransition(() => setNow(Date.now()));

    const timerId = setInterval(() => {
      startTransition(() => setNow(Date.now()));
    }, refreshEveryMs);

    // Stop the timer when the component leaves the screen.
    return () => clearInterval(timerId);
  }, [refreshEveryMs]);

  return now;
}
