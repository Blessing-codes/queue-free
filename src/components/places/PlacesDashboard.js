"use client";

// "use client": this component uses state (search text, chosen filter)
// and effects, which only work in the browser.

import { useState } from "react";
import { places } from "@/data/places";
import { ALL_CATEGORIES } from "@/data/categories";
import { useReports } from "@/context/ReportsContext";
import useNow from "@/hooks/useNow";
import {
  getReportsForPlace,
  getLiveStatus,
  getHourlyAverages,
  getQuietestHour,
  getDashboardSummary,
} from "@/lib/queue";
import { filterPlaceSummaries, sortByDistance, sortByShortestQueue } from "@/lib/placeFilters";
import { getGreeting } from "@/lib/time";
import SearchBar from "./SearchBar";
import SummaryTiles from "./SummaryTiles";
import FilterChips from "./FilterChips";
import ShortestToggle from "./ShortestToggle";
import PlaceCard from "./PlaceCard";
import styles from "./PlacesDashboard.module.scss";

export default function PlacesDashboard() {
  // ---------- State ----------
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [shortestFirst, setShortestFirst] = useState(false);
  // Reports come from Supabase through the shared ReportsContext.
  const { reports, status, errorMessage, retry } = useReports();
  const now = useNow();

  const isLoading = status === "loading" || now === null;

  // ---------- Header (shown even while loading) ----------
  const header = (
    <>
      <div className={styles.topBar}>
        <SearchBar value={searchText} onChange={setSearchText} />
        {/* Opens the quick report dialog in Stage 4. */}
        <button type="button" className={styles.reportButton} disabled>
          Report a queue
        </button>
      </div>

      <header className={styles.greeting}>
        <h1>{isLoading ? "Hello" : getGreeting(now)}</h1>
        <p className={styles.subtitle}>Here is who is quiet right now.</p>
      </header>
    </>
  );

  if (status === "error") {
    return (
      <div className={styles.dashboard}>
        {header}
        <div className={styles.empty} role="alert">
          <p>We couldn&apos;t load the live queues. Check your connection and try again.</p>
          <p className={styles.errorDetail}>{errorMessage}</p>
          <button type="button" className={styles.clearButton} onClick={retry}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.dashboard}>
        {header}
        <p className={styles.message} role="status">
          Loading live queues…
        </p>
      </div>
    );
  }

  // ---------- Work out each place's numbers ----------
  // One "summary" per place: the place itself plus everything we
  // calculate from its reports.
  const placeSummaries = places.map((place) => {
    const placeReports = getReportsForPlace(reports, place.id);
    const hourlyAverages = getHourlyAverages(placeReports, place.openHour, place.closeHour);

    return {
      place: place,
      status: getLiveStatus(placeReports, now),
      hourlyAverages: hourlyAverages,
      quietestHour: getQuietestHour(hourlyAverages),
    };
  });

  // Tiles count every place, whatever the filters say.
  const dashboardSummary = getDashboardSummary(placeSummaries, reports, now);

  // ---------- Filter, search and sort ----------
  const matchingPlaces = filterPlaceSummaries(placeSummaries, selectedCategory, searchText);
  const visiblePlaces = shortestFirst
    ? sortByShortestQueue(matchingPlaces)
    : sortByDistance(matchingPlaces);

  function clearFilters() {
    setSearchText("");
    setSelectedCategory(ALL_CATEGORIES);
  }

  return (
    <div className={styles.dashboard}>
      {header}

      <SummaryTiles summary={dashboardSummary} />

      <div className={styles.filterBar}>
        <FilterChips selected={selectedCategory} onSelect={setSelectedCategory} />
        <ShortestToggle checked={shortestFirst} onChange={setShortestFirst} />
      </div>

      {/* aria-live: screen readers announce the new count as you type. */}
      <p className={styles.resultCount} aria-live="polite">
        Showing {visiblePlaces.length} of {places.length} places
        {shortestFirst && ", shortest queue first"}
      </p>

      {visiblePlaces.length === 0 ? (
        <div className={styles.empty}>
          <p>No places match your search. Try another name or category.</p>
          <button type="button" className={styles.clearButton} onClick={clearFilters}>
            Clear search and filters
          </button>
        </div>
      ) : (
        <ul className={styles.grid}>
          {visiblePlaces.map((summary) => (
            <li key={summary.place.id}>
              <PlaceCard summary={summary} now={now} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
