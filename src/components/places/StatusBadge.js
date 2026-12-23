import { LEVELS } from "@/lib/queue";
import styles from "./StatusBadge.module.scss";

// Rounded pill showing the queue level as a WORD (Short, Moderate, Long),
// so colour is never the only signal.
// level: "short" | "moderate" | "long" | null (null = no recent reports)
export default function StatusBadge({ level }) {
  if (!level) {
    return <span className={`${styles.badge} ${styles.unknown}`}>No recent reports</span>;
  }

  return (
    <span className={`${styles.badge} ${styles[level]}`}>
      {LEVELS[level].label}
    </span>
  );
}
