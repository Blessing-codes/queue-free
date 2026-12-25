// The pages in the app's navigation.
// The Sidebar (laptop/tablet) and BottomNav (mobile) both read this
// list, so a page only has to be added in one place.
//   label      – text in the sidebar
//   shortLabel – shorter text for the mobile bottom bar
//   icon       – name of the icon in NavIcon.js
export const navItems = [
  { href: "/", label: "Places", shortLabel: "Places", icon: "places" },
  { href: "/reports", label: "My reports", shortLabel: "Reports", icon: "reports" },
  { href: "/carry", label: "What to carry", shortLabel: "Checklist", icon: "carry" },
  { href: "/saved", label: "Saved places", shortLabel: "Saved", icon: "saved" },
];

// Works out whether a nav link is for the page we are on.
// "/" (Places) matches the home page and the place details pages
// ("/places/ecobank-ridge"). Other links also match their sub-pages,
// e.g. "/carry/ecobank-ridge" keeps "What to carry" active.
export function isActiveLink(href, currentPath) {
  if (!currentPath) return false;
  if (href === "/") return currentPath === "/" || currentPath.startsWith("/places/");
  return currentPath === href || currentPath.startsWith(href + "/");
}
