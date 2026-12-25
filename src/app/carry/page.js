import Link from "next/link";
import { places } from "@/data/places";
import { getCategory } from "@/data/categories";
import { getServicesForPlace } from "@/data/checklists";
import styles from "./page.module.scss";

export const metadata = {
  title: "What to carry · Queue-Free",
};

// "What to carry" from the menu: pick a place to see its checklist.
// No state or effects here, so this stays a Server Component.
export default function WhatToCarryPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>What to carry</h1>
        <p className={styles.intro}>
          Choose a place to see the documents and fees you need, so you only queue once.
        </p>
      </header>

      <ul className={styles.grid}>
        {places.map((place) => {
          const category = getCategory(place.categoryId);
          const serviceCount = getServicesForPlace(place.id).length;

          return (
            <li key={place.id}>
              <Link href={`/carry/${place.id}`} className={styles.placeLink}>
                <span className={styles.initial} aria-hidden="true">
                  {category.initial}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{place.name}</span>
                  <span className={styles.meta}>
                    {category.singular} · {serviceCount}{" "}
                    {serviceCount === 1 ? "service" : "services"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
