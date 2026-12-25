"use client";

import { startTransition, useEffect, useState } from "react";

// Reads a saved list of ids from the browser's storage.
// Returns [] if nothing is saved, or if storage can't be used
// (for example some private-browsing modes block it).
function readList(storageKey) {
  try {
    const saved = window.localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function writeList(storageKey, ids) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Storage is full or blocked: the list still works until the page closes.
  }
}

// A list of ids saved in this browser (localStorage), so it is still
// there next time. Used for checklist ticks and for saved places.
//   storageKey – the name the list is saved under
// Returns { ids, isLoaded, has(id), toggle(id), clear() }.
//
// localStorage only exists in the browser, so we read it in useEffect,
// after the page has loaded (the same reason as useNow).
export default function useStoredList(storageKey) {
  const [ids, setIds] = useState([]);
  // Which key the current list was loaded for. If the key changes
  // (e.g. switching checklist tabs), we must load that list instead.
  const [loadedKey, setLoadedKey] = useState(null);

  useEffect(() => {
    const saved = readList(storageKey);
    startTransition(() => {
      setIds(saved);
      setLoadedKey(storageKey);
    });
  }, [storageKey]);

  // Saving happens here, when the user acts, rather than in an effect.
  // That way we can never overwrite a saved list with an empty one
  // before it has finished loading.
  function save(newIds) {
    setIds(newIds);
    writeList(storageKey, newIds);
  }

  function has(id) {
    return ids.includes(id);
  }

  // Adds the id if it's missing, removes it if it's there.
  function toggle(id) {
    if (ids.includes(id)) {
      save(ids.filter((existing) => existing !== id));
    } else {
      save([...ids, id]);
    }
  }

  function clear() {
    save([]);
  }

  return {
    ids,
    isLoaded: loadedKey === storageKey,
    has,
    toggle,
    clear,
  };
}
