import { ALL_CATEGORIES, categories } from "@/data/categories";
import styles from "./FilterChips.module.scss";

// The category chips: All, Banks, Hospitals, ECG, Government.
//   selected – the category id currently chosen
//   onSelect – called with a category id when a chip is clicked
export default function FilterChips({ selected, onSelect }) {
  // "All" first, then one chip per category.
  const chips = [{ id: ALL_CATEGORIES, label: "All" }, ...categories];

  return (
    <div className={styles.chips} role="group" aria-label="Filter by category">
      {chips.map((chip) => {
        const isSelected = chip.id === selected;

        return (
          <button
            key={chip.id}
            type="button"
            className={isSelected ? `${styles.chip} ${styles.selected}` : styles.chip}
            // aria-pressed tells screen readers which chip is switched on.
            aria-pressed={isSelected}
            onClick={() => onSelect(chip.id)}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
