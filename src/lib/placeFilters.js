// =============================================================
// Search, category filter and sorting for the Places dashboard.
// Each function returns a NEW list and leaves the original alone.
// =============================================================
import { ALL_CATEGORIES, getCategory } from "@/data/categories";

// Does a place match what the user typed?
// Matches the name, the area or the category, ignoring upper/lower case,
// so "ridge", "Ridge" and "RIDGE" all find "Ecobank, Ridge".
export function matchesSearch(place, searchText) {
  const query = searchText.trim().toLowerCase();
  if (query === "") return true; // empty search shows everything

  const category = getCategory(place.categoryId);
  const textToSearch = [place.name, place.area, category.label, category.singular]
    .join(" ")
    .toLowerCase();

  return textToSearch.includes(query);
}

// Keeps only places in the chosen category ("all" keeps every place).
export function matchesCategory(place, categoryId) {
  return categoryId === ALL_CATEGORIES || place.categoryId === categoryId;
}

// Applies the category filter and the search together.
// Works on the summaries built in PlacesDashboard, which look like
// { place, status, ... }.
export function filterPlaceSummaries(placeSummaries, categoryId, searchText) {
  return placeSummaries.filter(
    (summary) =>
      matchesCategory(summary.place, categoryId) &&
      matchesSearch(summary.place, searchText)
  );
}

// Nearest place first. This is the normal order.
export function sortByDistance(placeSummaries) {
  const copy = [...placeSummaries]; // sort() changes the list, so sort a copy
  copy.sort((a, b) => a.place.distanceKm - b.place.distanceKm);
  return copy;
}

// "Shortest queue right now": shortest live wait first.
// Places with no recent reports go to the end, because we don't
// know their queue. Ties are broken by distance (nearest first).
export function sortByShortestQueue(placeSummaries) {
  const copy = [...placeSummaries];

  copy.sort((a, b) => {
    const aKnown = a.status.hasLiveData;
    const bKnown = b.status.hasLiveData;

    if (aKnown && !bKnown) return -1; // a first
    if (!aKnown && bKnown) return 1; // b first
    if (aKnown && bKnown && a.status.waitMinutes !== b.status.waitMinutes) {
      return a.status.waitMinutes - b.status.waitMinutes;
    }
    return a.place.distanceKm - b.place.distanceKm;
  });

  return copy;
}
