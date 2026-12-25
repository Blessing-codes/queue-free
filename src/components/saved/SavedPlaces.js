"use client";

import Link from "next/link";
import { getPlace } from "@/data/places";
import { useReports } from "@/context/ReportsContext";
import useNow from "@/hooks/useNow";
import useSavedPlaces from "@/hooks/useSavedPlaces";
import { summarisePlace } from "@/lib/queue";
import PlaceCard from "@/components/places/PlaceCard";
import styles from "./SavedPlaces.module.scss";

// The places this browser has saved, shown as the same live cards
// as the dashboard, each with a "Remove" button.
export default function SavedPlaces() {
  const { reports, status, errorMessage, retry } = useReports();
  const now = useNow();
  const savedPlaces = useSavedPlaces();

  if (status === "error") {
    return (
      <div className={styles.message} role="alert">
        <p>We couldn&apos;t load the live queues. Check your connection and try again.</p>
        <p className={styles.detail}>{errorMessage}</p>
        <button type="button" className={styles.secondary} onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  if (status === "loading" || now === null || !savedPlaces.isLoaded) {
    return (
      <p className={styles.detail} role="status">
        Loading your saved places…
      </p>
    );
  }

  // Turn saved ids into places. Skip any id that is no longer in places.js.
  const places = [];
  for (const placeId of savedPlaces.ids) {
    const place = getPlace(placeId);
    if (place) places.push(place);
  }

  if (places.length === 0) {
    return (
      <div className={styles.message}>
        <p>
          No saved places yet. Open a place and tap <strong>Save this place</strong> to keep
          it here for quick access.
        </p>
        <Link href="/" className={styles.primary}>
          Browse places
        </Link>
      </div>
    );
  }

  return (
    <ul className={styles.grid}>
      {places.map((place) => (
        <li key={place.id} className={styles.item}>
          <PlaceCard summary={summarisePlace(place, reports, now)} now={now} />
          <button
            type="button"
            className={styles.removeButton}
            onClick={() => savedPlaces.toggle(place.id)}
          >
            Remove<span className="visually-hidden"> {place.name}</span> from saved
          </button>
        </li>
      ))}
    </ul>
  );
}
