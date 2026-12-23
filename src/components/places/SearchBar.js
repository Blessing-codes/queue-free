import styles from "./SearchBar.module.scss";

// Text box for searching places by name, area or category.
// It is "controlled": the text lives in the parent's state (value),
// and every key press tells the parent the new text (onChange).
export default function SearchBar({ value, onChange }) {
  return (
    <div className={styles.searchBar}>
      {/* A real label for screen readers, hidden visually because the placeholder explains it. */}
      <label htmlFor="place-search" className="visually-hidden">
        Search places
      </label>
      <input
        id="place-search"
        type="search"
        className={styles.input}
        placeholder="Search banks, ECG offices, hospitals"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
    </div>
  );
}
