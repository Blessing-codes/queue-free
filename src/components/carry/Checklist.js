"use client";

import { useState } from "react";
import Link from "next/link";
import { getServicesForPlace } from "@/data/checklists";
import useStoredList from "@/hooks/useStoredList";
import {
  countTicked,
  getAllItems,
  getTotalFees,
  formatCedis,
  getChecklistStorageKey,
} from "@/lib/checklist";
import ChecklistItem from "./ChecklistItem";
import ProgressBar from "./ProgressBar";
import styles from "./Checklist.module.scss";

// The "What to carry" screen for one place: a tab per service, then
// Documents and Fees lists, and a progress panel. Ticks are saved
// in this browser (see useStoredList).
//   place – the place object from places.js
export default function Checklist({ place }) {
  const services = getServicesForPlace(place.id);
  const [selectedServiceId, setSelectedServiceId] = useState(
    services.length > 0 ? services[0].id : null
  );

  const service = services.find((option) => option.id === selectedServiceId);

  // The ticked item ids for this place + service, saved in this browser.
  // (Hooks must run on every render, so we call this even with no service.)
  const storageKey = getChecklistStorageKey(place.id, selectedServiceId);
  const {
    ids: tickedIds,
    isLoaded,
    toggle,
    clear: clearAll,
  } = useStoredList(storageKey);

  const heading = (
    <header className={styles.header}>
      <nav aria-label="Breadcrumb">
        <ol className={styles.breadcrumb}>
          <li>
            <Link href="/carry">What to carry</Link>
          </li>
          <li aria-current="page">{place.name}</li>
        </ol>
      </nav>
      <h1>{place.name}</h1>
      <p className={styles.intro}>Before you leave home, tick off what you have.</p>
    </header>
  );

  if (!service) {
    return (
      <div className={styles.page}>
        {heading}
        <p className={styles.panel}>We don&apos;t have a checklist for this place yet.</p>
      </div>
    );
  }

  const totalItems = getAllItems(service).length;
  const tickedCount = countTicked(service, tickedIds);
  const isReady = tickedCount === totalItems;

  return (
    <div className={styles.page}>
      {heading}

      {/* Service tabs: each service needs different items. */}
      {services.length > 1 && (
        <div className={styles.tabs} role="group" aria-label="Choose a service">
          {services.map((option) => {
            const isSelected = option.id === selectedServiceId;
            return (
              <button
                key={option.id}
                type="button"
                className={isSelected ? `${styles.tab} ${styles.selectedTab}` : styles.tab}
                aria-pressed={isSelected}
                onClick={() => setSelectedServiceId(option.id)}
              >
                {option.name}
              </button>
            );
          })}
        </div>
      )}

      <div className={styles.layout}>
        {/* ---------- Documents and Fees ---------- */}
        <div className={styles.lists}>
          <section aria-labelledby="documents-heading">
            <h2 id="documents-heading" className={styles.listTitle}>
              Documents
            </h2>
            <ul className={styles.list}>
              {service.documents.map((item) => (
                <ChecklistItem
                  key={item.id}
                  item={item}
                  checked={tickedIds.includes(item.id)}
                  onToggle={() => toggle(item.id)}
                  disabled={!isLoaded}
                />
              ))}
            </ul>
          </section>

          <section aria-labelledby="fees-heading">
            <h2 id="fees-heading" className={styles.listTitle}>
              Fees
            </h2>
            {service.fees.length === 0 ? (
              <p className={styles.noFees}>No fees for this service.</p>
            ) : (
              <ul className={styles.list}>
                {service.fees.map((item) => (
                  <ChecklistItem
                    key={item.id}
                    item={item}
                    checked={tickedIds.includes(item.id)}
                    onToggle={() => toggle(item.id)}
                    disabled={!isLoaded}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* ---------- Progress panel ---------- */}
        <aside className={styles.panel} aria-labelledby="progress-heading">
          <h2 id="progress-heading" className={styles.progressTitle}>
            {tickedCount} of {totalItems} ready
          </h2>
          <ProgressBar value={tickedCount} max={totalItems} label="Checklist progress" />

          {/* role="status": screen readers announce it when it appears. */}
          <p role="status" className={styles.readyMessage}>
            {isReady ? "You're ready to go!" : ""}
          </p>

          {service.fees.length > 0 && (
            <p className={styles.total}>
              Total fees: <strong>{formatCedis(getTotalFees(service))}</strong>
            </p>
          )}

          <Link href={`/places/${place.id}`} className={styles.primary}>
            Check the queue
          </Link>
          <button
            type="button"
            className={styles.secondary}
            onClick={clearAll}
            disabled={tickedCount === 0}
          >
            Untick all
          </button>
          <p className={styles.note}>Your ticks are saved on this device.</p>
        </aside>
      </div>
    </div>
  );
}
