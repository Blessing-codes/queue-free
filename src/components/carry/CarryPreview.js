"use client";

import Link from "next/link";
import { getServicesForPlace } from "@/data/checklists";
import useStoredList from "@/hooks/useStoredList";
import { countTicked, getAllItems, getChecklistStorageKey } from "@/lib/checklist";
import ProgressBar from "./ProgressBar";
import styles from "./CarryPreview.module.scss";

// A small "What to carry" summary for the place details page:
// progress for the place's first service, and a link to the full list.
// It reads the same saved ticks as the checklist, so they always match.
export default function CarryPreview({ place }) {
  const services = getServicesForPlace(place.id);
  const firstService = services.length > 0 ? services[0] : null;
  const storageKey = getChecklistStorageKey(place.id, firstService ? firstService.id : null);
  const { ids: tickedIds } = useStoredList(storageKey);

  if (!firstService) {
    return <p className={styles.text}>No checklist for this place yet.</p>;
  }

  const totalItems = getAllItems(firstService).length;
  const tickedCount = countTicked(firstService, tickedIds);

  return (
    <div className={styles.preview}>
      <p className={styles.text}>
        <strong>{firstService.name}:</strong> {tickedCount} of {totalItems} ready
      </p>
      <ProgressBar
        value={tickedCount}
        max={totalItems}
        label={`${firstService.name} checklist progress`}
      />
      <Link href={`/carry/${place.id}`} className={styles.link}>
        Open the checklist
      </Link>
    </div>
  );
}
