import styles from "./SummaryTiles.module.scss";

// The three numbers at the top of the dashboard.
//   summary – from getDashboardSummary() in lib/queue.js
export default function SummaryTiles({ summary }) {
  const { shortQueueCount, averageWaitToday, reportsLastHour } = summary;

  const tiles = [
    {
      value: shortQueueCount,
      label: shortQueueCount === 1 ? "place with a short queue" : "places with a short queue",
    },
    {
      // "–" when nobody has reported today yet.
      value: averageWaitToday === null ? "–" : `${averageWaitToday} min`,
      label: "average wait today",
    },
    {
      value: reportsLastHour,
      label: reportsLastHour === 1 ? "report in the last hour" : "reports in the last hour",
    },
  ];

  return (
    <ul className={styles.tiles}>
      {tiles.map((tile) => (
        <li key={tile.label} className={styles.tile}>
          <span className={styles.value}>{tile.value}</span>
          <span className={styles.label}>{tile.label}</span>
        </li>
      ))}
    </ul>
  );
}
