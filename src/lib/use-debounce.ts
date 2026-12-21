"use client";

import { useEffect, useRef } from "react";

// Runs the latest call once typing pauses, so a search box can search as you type without a request per key.
export function useDebounced(delay = 350) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return (run: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(run, delay);
  };
}
