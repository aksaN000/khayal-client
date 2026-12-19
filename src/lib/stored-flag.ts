"use client";

import { useSyncExternalStore } from "react";

// A small on/off choice kept in the browser (a hidden panel, folded ideas), shared by every component that reads it.
const listeners = new Map<string, Set<() => void>>();

export function useStoredFlag(key: string, on = "hidden") {
  return useSyncExternalStore(
    (listener) => {
      const set = listeners.get(key) ?? new Set();
      set.add(listener);
      listeners.set(key, set);
      return () => set.delete(listener);
    },
    () => localStorage.getItem(key) === on,
    () => false,
  );
}

export function setStoredFlag(key: string, value: boolean, on = "hidden", off = "shown") {
  localStorage.setItem(key, value ? on : off);
  for (const listener of listeners.get(key) ?? []) listener();
}
