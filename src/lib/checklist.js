// Small helpers for the "What to carry" checklist.

// Every item of a service (documents first, then fees) in one list.
export function getAllItems(service) {
  return [...service.documents, ...service.fees];
}

// How many of the service's items are ticked.
// tickedIds is the list of item ids the user has ticked.
export function countTicked(service, tickedIds) {
  let count = 0;
  for (const item of getAllItems(service)) {
    if (tickedIds.includes(item.id)) count++;
  }
  return count;
}

// Total of all fees for a service, in GH₵.
export function getTotalFees(service) {
  let total = 0;
  for (const fee of service.fees) {
    total += fee.amount;
  }
  return total;
}

// 50 → "GH₵ 50", 12.5 → "GH₵ 12.50", 0 → "Free".
export function formatCedis(amount) {
  if (amount === 0) return "Free";
  const isWholeNumber = Number.isInteger(amount);
  return `GH₵ ${isWholeNumber ? amount : amount.toFixed(2)}`;
}

// The key a checklist's ticks are saved under in the browser,
// e.g. "queue-free:checklist:ecobank-ridge:open-account".
export function getChecklistStorageKey(placeId, serviceId) {
  return `queue-free:checklist:${placeId}:${serviceId}`;
}
