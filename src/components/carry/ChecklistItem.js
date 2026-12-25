import { formatCedis } from "@/lib/checklist";
import styles from "./ChecklistItem.module.scss";

// One row: a checkbox, the item, and (for fees) the amount on the right.
// The whole row is a <label>, so clicking anywhere on it ticks the box.
//   item     – { id, label, amount? }
//   checked  – is it ticked?
//   onToggle – called when the box is clicked
//   disabled – true while the saved ticks are still loading
export default function ChecklistItem({ item, checked, onToggle, disabled }) {
  const isFee = item.amount !== undefined;

  return (
    <li>
      <label className={checked ? `${styles.row} ${styles.checked}` : styles.row}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={checked}
          onChange={onToggle}
          disabled={disabled}
        />
        <span className={styles.label}>{item.label}</span>
        {isFee && <span className={styles.amount}>{formatCedis(item.amount)}</span>}
      </label>
    </li>
  );
}
