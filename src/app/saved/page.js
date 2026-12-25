import SavedPlaces from "@/components/saved/SavedPlaces";
import styles from "./page.module.scss";

export const metadata = {
  title: "Saved places · Queue-Free",
};

// Saved places: quick access to the places you visit often.
export default function SavedPlacesPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Saved places</h1>
        <p className={styles.intro}>Your usual places, with their live queues.</p>
      </header>
      <SavedPlaces />
    </div>
  );
}
