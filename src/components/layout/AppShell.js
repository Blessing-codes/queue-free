import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import styles from "./AppShell.module.scss";

// The page frame shared by every screen:
//   laptop – fixed sidebar on the left, page content on the right
//   tablet – same, but the sidebar shrinks to icons
//   mobile – no sidebar; a navigation bar along the bottom
export default function AppShell({ children }) {
  return (
    <div className={styles.shell}>
      {/* Lets keyboard users jump past the navigation. Hidden until focused. */}
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>

      <Sidebar />

      <main id="main-content" className={styles.main}>
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
