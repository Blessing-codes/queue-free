import { Suspense } from "react";
import NavList from "./NavList";
import NavLinks from "./NavLinks";
import styles from "./BottomNav.module.scss";

// Navigation bar fixed to the bottom of the screen on mobile,
// where it is easy to reach with a thumb. Hidden on larger screens.
export default function BottomNav() {
  return (
    <nav className={styles.bottomNav} aria-label="Main">
      <Suspense fallback={<NavList variant="bottom" activePath={null} />}>
        <NavLinks variant="bottom" />
      </Suspense>
    </nav>
  );
}
