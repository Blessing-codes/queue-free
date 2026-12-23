// The kinds of place Queue-Free covers.
//   id       – stored on each place (see places.js)
//   label    – text on the filter chip
//   singular – text on a place card, e.g. "Bank · 1.2 km"
//   initial  – letter shown in the rounded square on each card
export const categories = [
  { id: "bank", label: "Banks", singular: "Bank", initial: "B" },
  { id: "hospital", label: "Hospitals", singular: "Hospital", initial: "H" },
  { id: "ecg", label: "ECG", singular: "ECG office", initial: "E" },
  { id: "government", label: "Government", singular: "Government", initial: "G" },
];

// Special filter value meaning "don't filter by category".
export const ALL_CATEGORIES = "all";

// Finds a category by its id, e.g. getCategory("bank").
export function getCategory(categoryId) {
  return categories.find((category) => category.id === categoryId);
}
