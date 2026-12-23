import styles from "./HourStrip.module.scss";

const MAX_BAR_HEIGHT = 32; // pixels
const MIN_BAR_HEIGHT = 4; // so even a tiny wait shows a sliver

// A small row of bars, one per opening hour, showing the typical wait.
// The quietest hour is drawn in indigo.
//   hourlyAverages – from getHourlyAverages() in lib/queue.js
//   quietestHour   – from getQuietestHour()
//
// It is hidden from screen readers (aria-hidden) because the card
// already says "Quietest around 2 PM" in words.
export default function HourStrip({ hourlyAverages, quietestHour }) {
  // The tallest bar is the hour with the longest wait.
  let longestWait = 0;
  for (const entry of hourlyAverages) {
    if (entry.averageMinutes > longestWait) longestWait = entry.averageMinutes;
  }

  return (
    <div className={styles.strip} aria-hidden="true">
      {hourlyAverages.map((entry) => {
        let height = MIN_BAR_HEIGHT;
        if (entry.averageMinutes !== null && longestWait > 0) {
          height = Math.max(
            MIN_BAR_HEIGHT,
            (entry.averageMinutes / longestWait) * MAX_BAR_HEIGHT
          );
        }

        const isQuietest = entry.hour === quietestHour;

        return (
          <span
            key={entry.hour}
            className={isQuietest ? `${styles.bar} ${styles.quietest}` : styles.bar}
            // The height depends on the data, so it is set inline.
            style={{ height: `${height}px` }}
          />
        );
      })}
    </div>
  );
}
