import Link from "next/link";
import styles from "./not-found.module.scss";

// Shown for any address that doesn't exist, e.g. /places/not-a-real-place.
export default function NotFound() {
  return (
    <section className={styles.wrapper}>
      <h1>We couldn&apos;t find that page</h1>
      <p className={styles.text}>
        The place or page may have moved. Let&apos;s get you back to the live queues.
      </p>
      <Link href="/" className={styles.button}>
        Back to Places
      </Link>
    </section>
  );
}
