import { LEVELS } from "@/lib/queue";
import styles from "./LevelPicker.module.scss";

// Icon symbols, so each level has a shape as well as a colour.
const LEVEL_SYMBOLS = { short: "✓", moderate: "•", long: "!" };
const LEVEL_ORDER = ["short", "moderate", "long"];

// Three large options: Short, Moderate, Long, each with its time range.
// They are real radio buttons, so arrow keys and screen readers work.
//   name     – groups the radios (must be unique on the page)
//   value    – the chosen level, or null
//   onChange – called with "short" | "moderate" | "long"
//   legend   – the question shown above the options
export default function LevelPicker({ name, value, onChange, legend }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>{legend}</legend>

      <div className={styles.options}>
        {LEVEL_ORDER.map((level) => {
          const isSelected = value === level;

          return (
            <label
              key={level}
              className={isSelected ? `${styles.option} ${styles.selected}` : styles.option}
            >
              <input
                type="radio"
                name={name}
                value={level}
                checked={isSelected}
                onChange={() => onChange(level)}
                className={styles.radio}
              />
              <span className={`${styles.icon} ${styles[level]}`} aria-hidden="true">
                {LEVEL_SYMBOLS[level]}
              </span>
              <span className={styles.text}>
                <span className={styles.word}>{LEVELS[level].label}</span>
                <span className={styles.range}>{LEVELS[level].range}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
