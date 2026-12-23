import styles from "./ShortestToggle.module.scss";

// Checkbox for "Shortest queue right now". When ticked, the dashboard
// sorts places by their live wait, shortest first.
export default function ShortestToggle({ checked, onChange }) {
  return (
    <label className={styles.toggle}>
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      Shortest queue right now
    </label>
  );
}
