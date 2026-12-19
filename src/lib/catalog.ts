"use client";

import { apiFetch } from "./api";
import type { Category } from "./listing";
import type { ShowSummary } from "./show";

type Shows = { onView: ShowSummary[]; upcoming: ShowSummary[]; past: ShowSummary[] };

let cached: Promise<{ categories: Category[]; shows: ShowSummary[] }> | null = null;

export function loadCatalog() {
  cached ??= Promise.all([apiFetch<Category[]>("/categories").catch(() => [] as Category[]), apiFetch<Shows>("/shows").catch(() => ({ onView: [], upcoming: [], past: [] }) as Shows)]).then(
    ([categories, shows]) => ({
      categories: categories.filter((category) => category.isActive !== false).sort((a, b) => (b.availableCount ?? 0) - (a.availableCount ?? 0)),
      shows: [...shows.onView, ...shows.upcoming, ...shows.past],
    }),
  );
  return cached;
}
