"use client";

// Error boundaries must be Client Components.

import { useEffect } from "react";
import Link from "next/link";
import styles from "./error.module.scss";

// Shown if something unexpected breaks while showing a page, instead of
// a blank screen. The sidebar and navigation stay usable.
// (In this version of Next.js the "try again" function is called retry.)
export default function Error({ error, retry }) {
  useEffect(() => {
    // Keep the details in the browser console for whoever is debugging.
    console.error(error);
  }, [error]);

  return (
    <section className={styles.wrapper} role="alert">
      <h1>Something went wrong</h1>
      <p className={styles.text}>
        Sorry, this page didn&apos;t load properly. Try again, or go back to the live queues.
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => retry()}>
          Try again
        </button>
        <Link href="/" className={styles.secondary}>
          Back to Places
        </Link>
      </div>
    </section>
  );
}
