import styles from "./ComingSoon.module.scss";

// Temporary page body for screens we haven't built yet.
// Each page replaces it in the stage named in `stage`.
export default function ComingSoon({ title, intro, stage }) {
  return (
    <section className={styles.wrapper}>
      <h1>{title}</h1>
      <p className={styles.intro}>{intro}</p>
      <p className={styles.note}>This screen is built in Stage {stage}.</p>
    </section>
  );
}
