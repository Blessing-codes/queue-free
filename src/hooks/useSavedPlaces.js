"use client";

import useStoredList from "./useStoredList";

// The places the user has saved, kept in this browser.
// Returns { ids, isLoaded, has(placeId), toggle(placeId), clear() }.
export default function useSavedPlaces() {
  return useStoredList("queue-free:saved-places");
}
