"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export type KindCount = { label: string; n: number };

export function useKindSuggestions(query: string, enabled = true) {
  const [items, setItems] = useState<KindCount[]>([]);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const q = query.trim().toLowerCase();
    const timer = setTimeout(() => {
      apiFetch<KindCount[]>(`/posts/kinds${q ? `?q=${encodeURIComponent(q)}` : ""}`)
        .then((rows) => active && setItems(rows))
        .catch(() => active && setItems([]));
    }, q ? 250 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, enabled]);
  return items;
}
