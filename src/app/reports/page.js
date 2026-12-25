import MyReports from "@/components/reports/MyReports";
import styles from "./page.module.scss";

export const metadata = {
  title: "My reports · Queue-Free",
};

// My reports: send a report, and see, edit or delete your own reports.
export default function MyReportsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>My reports</h1>
        <p className={styles.intro}>
          The queues you have reported. You can change or delete them at any time.
        </p>
      </header>
      <MyReports />
    </div>
  );
}
