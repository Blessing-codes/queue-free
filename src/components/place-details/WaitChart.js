import { LEVELS, getLevelFromMinutes } from "@/lib/queue";
import { formatHour, formatShortHour } from "@/lib/time";
import styles from "./WaitChart.module.scss";

// "Typical wait by hour": one bar per opening hour, coloured by queue
// level, with the quietest hour outlined in indigo.
// Built with plain HTML and CSS (no chart library).
//   hourlyAverages – from getHourlyAverages() in lib/queue.js
//   quietestHour   – from getQuietestHour()
//
// Colour is never the only signal: every bar shows its minutes as text,
// and screen readers get the same numbers as a table.
export default function WaitChart({ hourlyAverages, quietestHour }) {
  // The longest average wait sets the scale: that bar is full height.
  let longestWait = 0;
  for (const entry of hourlyAverages) {
    if (entry.averageMinutes > longestWait) longestWait = entry.averageMinutes;
  }

  const hasData = longestWait > 0;
  if (!hasData) {
    return (
      <p className={styles.empty}>
        No reports yet, so there&apos;s no pattern to show. Be the first to help others!
      </p>
    );
  }

  return (
    <div>
      {/* The visual chart. Hidden from screen readers, who get the table below. */}
      <div className={styles.chart} aria-hidden="true">
        {hourlyAverages.map((entry) => {
          const isQuietest = entry.hour === quietestHour;
          const columnClass = isQuietest ? `${styles.column} ${styles.quietest}` : styles.column;

          // An hour without reports gets an empty sand-coloured stub.
          if (entry.averageMinutes === null) {
            return (
              <div key={entry.hour} className={columnClass}>
                <span className={styles.value}>–</span>
                <span className={styles.barArea}>
                  <span className={`${styles.bar} ${styles.noData}`} />
                </span>
                <span className={styles.hour}>
                  <span className={styles.hourFull}>{formatHour(entry.hour)}</span>
                  <span className={styles.hourShort}>{formatShortHour(entry.hour)}</span>
                </span>
              </div>
            );
          }

          const level = getLevelFromMinutes(entry.averageMinutes);
          // Height as a percentage of the tallest bar (at least 4%, so it's visible).
          const heightPercent = Math.max(4, (entry.averageMinutes / longestWait) * 100);

          return (
            <div key={entry.hour} className={columnClass}>
              <span className={styles.value}>{entry.averageMinutes}</span>
              <span className={styles.barArea}>
                <span
                  className={`${styles.bar} ${styles[level]}`}
                  style={{ height: `${heightPercent}%` }}
                />
              </span>
              <span className={styles.hour}>
                <span className={styles.hourFull}>{formatHour(entry.hour)}</span>
                <span className={styles.hourShort}>{formatShortHour(entry.hour)}</span>
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend: what each colour means, in words. */}
      <ul className={styles.legend} aria-hidden="true">
        {["short", "moderate", "long"].map((level) => (
          <li key={level}>
            <span className={`${styles.swatch} ${styles[level]}`} />
            {LEVELS[level].label}
          </li>
        ))}
        <li>
          <span className={`${styles.swatch} ${styles.quietSwatch}`} />
          Quietest hour
        </li>
      </ul>

      {/* The same numbers as a table, for screen readers. */}
      <table className="visually-hidden">
        <caption>Typical wait by hour, in minutes</caption>
        <thead>
          <tr>
            <th scope="col">Hour</th>
            <th scope="col">Typical wait</th>
          </tr>
        </thead>
        <tbody>
          {hourlyAverages.map((entry) => (
            <tr key={entry.hour}>
              <th scope="row">{formatHour(entry.hour)}</th>
              <td>
                {entry.averageMinutes === null
                  ? "No reports"
                  : `${entry.averageMinutes} minutes, ${LEVELS[getLevelFromMinutes(entry.averageMinutes)].label}`}
                {entry.hour === quietestHour && " (quietest)"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
