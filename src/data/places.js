// SAMPLE DATA – placeholder places in Accra.
// Names, distances and opening hours are examples only; swap them freely.
//   id         – unique, used in links and to match reports to a place
//   categoryId – one of the ids in categories.js
//   area       – neighbourhood, also searched by the search bar
//   distanceKm – fixed for now (we don't use the phone's location)
//   openHour / closeHour – 24-hour clock; closeHour is when doors shut
export const places = [
  {
    id: "ecobank-ridge",
    name: "Ecobank, Ridge",
    categoryId: "bank",
    area: "Ridge",
    distanceKm: 1.2,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "ridge-hospital-opd",
    name: "Ridge Hospital, OPD",
    categoryId: "hospital",
    area: "Ridge",
    distanceKm: 1.8,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "fidelity-bank-osu",
    name: "Fidelity Bank, Osu",
    categoryId: "bank",
    area: "Osu",
    distanceKm: 2.4,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "gcb-high-street",
    name: "GCB Bank, High Street",
    categoryId: "bank",
    area: "Accra Central",
    distanceKm: 3.1,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "passport-office-accra",
    name: "Passport Office, Accra",
    categoryId: "government",
    area: "Ministries",
    distanceKm: 3.5,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "nia-ghana-card-accra",
    name: "NIA Ghana Card Centre",
    categoryId: "government",
    area: "Accra Central",
    distanceKm: 4.0,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "korle-bu-opd",
    name: "Korle Bu Teaching Hospital, OPD",
    categoryId: "hospital",
    area: "Korle Bu",
    distanceKm: 4.6,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "ecg-kaneshie",
    name: "ECG Office, Kaneshie",
    categoryId: "ecg",
    area: "Kaneshie",
    distanceKm: 5.2,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "dvla-accra",
    name: "DVLA Office, Accra",
    categoryId: "government",
    area: "Cantonments",
    distanceKm: 6.0,
    openHour: 8,
    closeHour: 17,
  },
  {
    id: "ecg-madina",
    name: "ECG Office, Madina",
    categoryId: "ecg",
    area: "Madina",
    distanceKm: 9.8,
    openHour: 8,
    closeHour: 17,
  },
];

// Finds a place by its id, e.g. getPlace("ecobank-ridge").
export function getPlace(placeId) {
  return places.find((place) => place.id === placeId);
}
