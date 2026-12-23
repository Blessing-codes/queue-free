// Small outline icons for the navigation, drawn with inline SVG
// so we don't need an icon library. They are decorative
// (aria-hidden) because every link also has a text label.
const iconPaths = {
  // map pin
  places: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  // speech bubble
  reports: "M4 5h16v11H9l-5 4z",
  // clipboard with a tick
  carry: "M8 4h8v3H8z M6 5H5v16h14V5h-1 M9 14l2 2 4-4",
  // bookmark
  saved: "M6 3h12v18l-6-4-6 4z",
};

export default function NavIcon({ name }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
