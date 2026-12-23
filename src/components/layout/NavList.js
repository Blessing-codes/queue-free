import Link from "next/link";
import NavIcon from "./NavIcon";
import { navItems, isActiveLink } from "./navItems";
import styles from "./NavList.module.scss";

// Draws the list of navigation links.
//   variant    – "sidebar" (laptop/tablet) or "bottom" (mobile bar)
//   activePath – the current URL path, used to highlight the active link
//
// This component has no hooks, so it can also be shown as the
// Suspense fallback in Sidebar/BottomNav (see NavLinks.js for why).
export default function NavList({ variant, activePath }) {
  const isSidebar = variant === "sidebar";

  return (
    <ul className={isSidebar ? styles.sidebarList : styles.bottomList}>
      {navItems.map((item) => {
        const isActive = isActiveLink(item.href, activePath);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={isActive ? `${styles.link} ${styles.active}` : styles.link}
              // Tells screen readers which page is the current one.
              aria-current={isActive ? "page" : undefined}
            >
              <NavIcon name={item.icon} />
              <span className={styles.label}>
                {isSidebar ? item.label : item.shortLabel}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
