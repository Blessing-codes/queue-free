"use client";

import { useReports } from "@/context/ReportsContext";
import useNow from "@/hooks/useNow";
import NewReportForm from "./NewReportForm";
import ReportItem from "./ReportItem";
import styles from "./MyReports.module.scss";

// The "My reports" screen: a form to add a report, then the list of
// reports this browser has sent (READ), each with Edit and Delete.
export default function MyReports() {
  const { reports, status, errorMessage, userId, retry } = useReports();
  const now = useNow();

  if (status === "error") {
    return (
      <div className={styles.message} role="alert">
        <p>We couldn&apos;t load your reports. Check your connection and try again.</p>
        <p className={styles.detail}>{errorMessage}</p>
        <button type="button" className={styles.retry} onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  if (status === "loading" || now === null) {
    return (
      <p className={styles.loading} role="status">
        Loading your reports…
      </p>
    );
  }

  // Only the reports sent from this browser (same anonymous user id).
  const myReports = reports.filter((report) => report.reporterId === userId);

  return (
    <div className={styles.layout}>
      <NewReportForm />

      <section className={styles.listSection} aria-labelledby="my-reports-heading">
        <h2 id="my-reports-heading">Your recent reports</h2>

        {myReports.length === 0 ? (
          <p className={styles.empty}>
            You haven&apos;t reported a queue yet. Your first report helps everyone waiting!
          </p>
        ) : (
          <ul className={styles.list}>
            {myReports.map((report) => (
              <ReportItem key={report.id} report={report} now={now} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
