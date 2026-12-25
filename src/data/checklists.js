// SAMPLE DATA – documents and fees for each place's services.
// The items and amounts (GH₵) are PLACEHOLDERS for the demo: check the
// real requirements with each office before using them.
//
// Each service:
//   id        – unique within the place (used to save ticks)
//   name      – shown on the service tab
//   documents – things to bring:  { id, label }
//   fees      – money to bring:   { id, label, amount }  (amount in GH₵, 0 = free)
//
// Places of the same kind share a list, so a new bank only needs one line
// in checklistsByPlace at the bottom.

const bankServices = [
  {
    id: "open-account",
    name: "Open an account",
    documents: [
      { id: "ghana-card", label: "Ghana Card" },
      { id: "passport-photos", label: "Two passport photos" },
      { id: "proof-of-address", label: "Proof of address (e.g. a utility bill)" },
      { id: "account-form", label: "Completed account opening form" },
    ],
    fees: [{ id: "opening-deposit", label: "Opening deposit", amount: 50 }],
  },
  {
    id: "replace-atm-card",
    name: "Replace an ATM card",
    documents: [
      { id: "ghana-card", label: "Ghana Card" },
      { id: "account-number", label: "Your account number" },
    ],
    fees: [{ id: "card-fee", label: "Card replacement fee", amount: 30 }],
  },
];

const hospitalServices = [
  {
    id: "opd-visit",
    name: "OPD visit",
    documents: [
      { id: "nhis-card", label: "Valid NHIS card" },
      { id: "ghana-card", label: "Ghana Card" },
      { id: "folder-number", label: "Hospital folder number (if you've been before)" },
    ],
    fees: [
      { id: "folder-fee", label: "New folder (first visit only)", amount: 20 },
      { id: "consultation", label: "Consultation (without NHIS)", amount: 60 },
    ],
  },
  {
    id: "lab-test",
    name: "Lab test",
    documents: [
      { id: "lab-request", label: "Doctor's lab request form" },
      { id: "nhis-card", label: "Valid NHIS card" },
    ],
    fees: [{ id: "lab-fee", label: "Lab test (typical, without NHIS)", amount: 80 }],
  },
];

const ecgServices = [
  {
    id: "new-meter",
    name: "New prepaid meter",
    documents: [
      { id: "ghana-card", label: "Ghana Card" },
      { id: "application-form", label: "Completed application form" },
      { id: "house-address", label: "Digital address (GhanaPost GPS) of the house" },
      { id: "wiring-certificate", label: "Wiring certificate from a certified electrician" },
    ],
    fees: [
      { id: "application-fee", label: "Application fee", amount: 50 },
      { id: "connection-fee", label: "Meter and connection fee", amount: 750 },
    ],
  },
  {
    id: "meter-fault",
    name: "Report a meter fault",
    documents: [
      { id: "ghana-card", label: "Ghana Card" },
      { id: "meter-number", label: "Meter number" },
      { id: "last-receipt", label: "Last top-up receipt" },
    ],
    fees: [],
  },
];

const passportServices = [
  {
    id: "new-passport",
    name: "Apply for a passport",
    documents: [
      { id: "ghana-card", label: "Ghana Card" },
      { id: "birth-certificate", label: "Birth certificate" },
      { id: "passport-photos", label: "Two passport photos" },
      { id: "appointment-letter", label: "Printed online application and appointment letter" },
    ],
    fees: [{ id: "application-fee", label: "Standard application fee", amount: 500 }],
  },
];

const niaServices = [
  {
    id: "first-registration",
    name: "First Ghana Card",
    documents: [
      { id: "birth-certificate", label: "Birth certificate or passport" },
      { id: "proof-of-residence", label: "Proof of residence (digital address)" },
    ],
    fees: [{ id: "registration", label: "First registration", amount: 0 }],
  },
  {
    id: "replace-card",
    name: "Replace a lost card",
    documents: [
      { id: "police-report", label: "Police report of the lost card" },
      { id: "card-number", label: "Old Ghana Card number" },
    ],
    fees: [{ id: "replacement-fee", label: "Replacement fee", amount: 150 }],
  },
];

const dvlaServices = [
  {
    id: "renew-licence",
    name: "Renew a driving licence",
    documents: [
      { id: "current-licence", label: "Current driving licence" },
      { id: "ghana-card", label: "Ghana Card" },
      { id: "eye-test", label: "Eye test report" },
    ],
    fees: [{ id: "renewal-fee", label: "Licence renewal fee", amount: 230 }],
  },
  {
    id: "register-vehicle",
    name: "Register a vehicle",
    documents: [
      { id: "customs-papers", label: "Customs clearance documents" },
      { id: "insurance", label: "Insurance certificate" },
      { id: "roadworthy", label: "Roadworthy certificate" },
    ],
    fees: [{ id: "registration-fee", label: "Registration fee", amount: 400 }],
  },
];

// Which services each place offers (keys are ids from places.js).
const checklistsByPlace = {
  "ecobank-ridge": bankServices,
  "fidelity-bank-osu": bankServices,
  "gcb-high-street": bankServices,
  "ridge-hospital-opd": hospitalServices,
  "korle-bu-opd": hospitalServices,
  "ecg-kaneshie": ecgServices,
  "ecg-madina": ecgServices,
  "passport-office-accra": passportServices,
  "nia-ghana-card-accra": niaServices,
  "dvla-accra": dvlaServices,
};

// The services for one place, or an empty list if we have none yet.
export function getServicesForPlace(placeId) {
  return checklistsByPlace[placeId] || [];
}
