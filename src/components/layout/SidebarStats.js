"use client";

import { useReports } from "@/context/ReportsContext";
import useNow from "@/hooks/useNow";
import { MINUTE_IN_MS } from "@/lib/time";
import styles from "./SidebarStats.module.scss";

// The "Today in Accra" box at the bottom of the sidebar.
// It reads the same shared reports as the dashboard (ReportsContext),
// so it updates as soon as someone sends a report.
export default function SidebarStats() {
  const { reports, status } = useReports();
  const now = useNow();

  let text = "Loading reports…";
  if (status === "error") {
    text = "Reports unavailable";
  } else if (status === "ready" && now !== null) {
    const oneHourAgo = now - 60 * MINUTE_IN_MS;
    const count = reports.filter((report) => report.createdAt >= oneHourAgo).length;
    text = `${count} ${count === 1 ? "report" : "reports"} in the last hour`;
  }

  return (
    <div className={styles.box}>
      <p className={styles.title}>Today in Accra</p>
      <p>{text}</p>
    </div>
  );
}
