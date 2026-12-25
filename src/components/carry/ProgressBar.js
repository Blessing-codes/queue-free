import styles from "./ProgressBar.module.scss";

// Thin teal bar on a sand track (Design Document 9.1).
//   value – how many are done
//   max   – how many there are in total
//   label – what the bar measures, read out by screen readers
export default function ProgressBar({ value, max, label }) {
  const percent = max === 0 ? 0 : Math.round((value / max) * 100);

  return (
    // role="progressbar" + the aria-value attributes let screen readers
    // say e.g. "Checklist progress, 3 of 6".
    <div
      className={styles.track}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} of ${max}`}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}
