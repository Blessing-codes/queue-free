"use client";

// "use client": the Report button opens the dialog (a browser action).

import Link from "next/link";
import { useReportDialog } from "@/context/ReportDialogContext";
import { getCategory } from "@/data/categories";
import { formatHour, formatTimeAgo } from "@/lib/time";
import StatusBadge from "./StatusBadge";
import HourStrip from "./HourStrip";
import styles from "./PlaceCard.module.scss";

// One place on the dashboard: name, category, live wait,
// the hourly strip, the quietest hour and how fresh the data is.
//   summary – { place, status, hourlyAverages, quietestHour }
//             (built in PlacesDashboard)
//   now     – current time, for "Updated 3 min ago"
export default function PlaceCard({ summary, now }) {
  const { place, status, hourlyAverages, quietestHour } = summary;
  const category = getCategory(place.categoryId);
  const { openReport } = useReportDialog();

  // The coloured left stripe matches the level; grey-sand when unknown.
  const stripeClass = status.hasLiveData ? styles[status.level] : styles.unknown;
  const cardClasses = [styles.card, stripeClass];
  if (status.isGettingOld) cardClasses.push(styles.gettingOld);

  return (
    <article className={cardClasses.join(" ")}>
      <div className={styles.header}>
        {/* Category initial, e.g. "B" for Bank. Decorative: the category is written below. */}
        <span className={styles.initial} aria-hidden="true">
          {category.initial}
        </span>

        <div className={styles.titleBlock}>
          {/* The name links to the place details page. */}
          <h2 className={styles.name}>
            <Link href={`/places/${place.id}`} className={styles.nameLink}>
              {place.name}
            </Link>
          </h2>
          <p className={styles.meta}>
            {category.singular} · {place.distanceKm.toFixed(1)} km
          </p>
        </div>

        <StatusBadge level={status.hasLiveData ? status.level : null} />
      </div>

      {status.hasLiveData ? (
        <p className={styles.wait}>
          {/* Screen readers say "About 10 min wait" instead of "tilde 10". */}
          <span className="visually-hidden">About </span>
          <span className={styles.waitNumber}>
            <span aria-hidden="true">~</span>
            {status.waitMinutes}
          </span>{" "}
          min wait
        </p>
      ) : (
        <p className={styles.noData}>
          No reports in the last 2 hours. Be the first to help others!
        </p>
      )}

      <div className={styles.strip}>
        <HourStrip hourlyAverages={hourlyAverages} quietestHour={quietestHour} />
      </div>

      <div className={styles.details}>
        {quietestHour !== null && (
          <p>
            Quietest around{" "}
            <strong className={styles.quietHour}>{formatHour(quietestHour)}</strong>
          </p>
        )}

        {status.hasLiveData && (
          <p className={styles.freshness}>
            Updated {formatTimeAgo(status.lastReportedAt, now)} · {status.reportCount}{" "}
            {status.reportCount === 1 ? "report" : "reports"}
            {status.isGettingOld && " (getting old)"}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => openReport(place.id)}
        >
          Report
          <span className="visually-hidden"> queue at {place.name}</span>
        </button>
        <Link href={`/carry/${place.id}`} className={styles.secondaryButton}>
          What to carry
          <span className="visually-hidden"> for {place.name}</span>
        </Link>
      </div>
    </article>
  );
}
