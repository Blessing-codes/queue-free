import { Suspense } from "react";
import Link from "next/link";
import NavList from "./NavList";
import NavLinks from "./NavLinks";
import SidebarStats from "./SidebarStats";
import styles from "./Sidebar.module.scss";

// The deep-teal sidebar shown on laptop and tablet screens.
// On mobile it is hidden and BottomNav takes its place.
export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <Link href="/" className={styles.brand}>
        {/* "Q" logo mark: decorative, the name next to it is the real label */}
        <span className={styles.logoMark} aria-hidden="true">
          Q
        </span>
        <span className={styles.logoText}>Queue-Free</span>
      </Link>

      <nav aria-label="Main">
        {/* Until the current URL is known, show the links without a highlight. */}
        <Suspense fallback={<NavList variant="sidebar" activePath={null} />}>
          <NavLinks variant="sidebar" />
        </Suspense>
      </nav>

      <SidebarStats />
    </aside>
  );
}
