"use client";

import Link from "next/link";
import { getCategory } from "@/data/categories";
import { useReports } from "@/context/ReportsContext";
import { useReportDialog } from "@/context/ReportDialogContext";
import useNow from "@/hooks/useNow";
import useSavedPlaces from "@/hooks/useSavedPlaces";
import { summarisePlace } from "@/lib/queue";
import { formatHour, formatTimeAgo } from "@/lib/time";
import StatusBadge from "@/components/places/StatusBadge";
import CarryPreview from "@/components/carry/CarryPreview";
import WaitChart from "./WaitChart";
import styles from "./PlaceDetails.module.scss";

// The place details screen: live status, best time to go, the
// wait-by-hour chart, and the Report button.
//   place – the place object from places.js (chosen by the URL)
export default function PlaceDetails({ place }) {
  const { reports, status: loadStatus, errorMessage, retry } = useReports();
  const { openReport } = useReportDialog();
  const now = useNow();
  const savedPlaces = useSavedPlaces();
  const isSaved = savedPlaces.has(place.id);
  const category = getCategory(place.categoryId);

  // ---------- Page heading (shown even while loading) ----------
  const heading = (
    <header className={styles.header}>
      {/* Breadcrumb: where this page sits in the app. */}
      <nav aria-label="Breadcrumb">
        <ol className={styles.breadcrumb}>
          <li>
            <Link href="/">Places</Link>
          </li>
          <li aria-current="page">{category.label}</li>
        </ol>
      </nav>
      <h1>{place.name}</h1>
      <p className={styles.meta}>
        {category.singular} · {place.area} · {place.distanceKm.toFixed(1)} km · Open{" "}
        {formatHour(place.openHour)} to {formatHour(place.closeHour)}
      </p>
    </header>
  );

  if (loadStatus === "error") {
    return (
      <div className={styles.page}>
        {heading}
        <div className={styles.card} role="alert">
          <p>We couldn&apos;t load the live queue. Check your connection and try again.</p>
          <p className={styles.small}>{errorMessage}</p>
          <button type="button" className={styles.secondary} onClick={retry}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (loadStatus === "loading" || now === null) {
    return (
      <div className={styles.page}>
        {heading}
        <p className={styles.small} role="status">
          Loading the live queue…
        </p>
      </div>
    );
  }

  // Same calculations as the dashboard card, so both always agree.
  const { status, hourlyAverages, quietestHour } = summarisePlace(place, reports, now);

  return (
    <div className={styles.page}>
      {heading}

      <div className={styles.layout}>
        {/* ---------- Left: live status, tip, chart ---------- */}
        <div className={styles.mainColumn}>
          <section
            className={status.isGettingOld ? `${styles.card} ${styles.gettingOld}` : styles.card}
            aria-labelledby="live-heading"
          >
            <h2 id="live-heading" className="visually-hidden">
              Live queue
            </h2>
            <StatusBadge level={status.hasLiveData ? status.level : null} />

            {status.hasLiveData ? (
              <>
                <p className={styles.wait}>
                  <span className="visually-hidden">About </span>
                  <span className={styles.waitNumber}>
                    <span aria-hidden="true">~</span>
                    {status.waitMinutes}
                  </span>{" "}
                  min right now
                </p>
                <p className={styles.small}>
                  Updated {formatTimeAgo(status.lastReportedAt, now)} · based on{" "}
                  {status.reportCount} {status.reportCount === 1 ? "report" : "reports"}
                  {status.isGettingOld && " (getting old)"}
                </p>
              </>
            ) : (
              <p>No reports in the last 2 hours. Be the first to help others!</p>
            )}
          </section>

          {/* Best-time tip, in indigo (the "quietest hour" colour). */}
          <p className={styles.tip}>
            {quietestHour !== null ? (
              <>
                Quietest around <strong>{formatHour(quietestHour)}</strong>
                <span className={styles.tipNote}> · based on the past week of reports</span>
              </>
            ) : (
              "Not enough reports yet to find the quietest hour."
            )}
          </p>

          <section className={styles.card} aria-labelledby="chart-heading">
            <h2 id="chart-heading" className={styles.sectionTitle}>
              Typical wait by hour
            </h2>
            <WaitChart hourlyAverages={hourlyAverages} quietestHour={quietestHour} />
          </section>
        </div>

        {/* ---------- Right: actions ---------- */}
        <aside className={styles.sideColumn}>
          <section className={styles.card} aria-labelledby="report-heading">
            <h2 id="report-heading" className={styles.sectionTitle}>
              In the queue now?
            </h2>
            <p className={styles.small}>Tell others how long it is. It takes five seconds.</p>
            <button type="button" className={styles.primary} onClick={() => openReport(place.id)}>
              Report the queue
            </button>
            {/* A toggle: the label stays the same and aria-pressed says whether it's on,
                so screen readers hear "Save this place, toggle button, pressed". */}
            <button
              type="button"
              className={isSaved ? `${styles.secondary} ${styles.saved}` : styles.secondary}
              aria-pressed={isSaved}
              onClick={() => savedPlaces.toggle(place.id)}
              disabled={!savedPlaces.isLoaded}
            >
              {isSaved && <span aria-hidden="true">✓</span>}
              Save this place
            </button>
          </section>

          <section className={styles.card} aria-labelledby="carry-heading">
            <h2 id="carry-heading" className={styles.sectionTitle}>
              What to carry
            </h2>
            <CarryPreview place={place} />
          </section>
        </aside>
      </div>
    </div>
  );
}
