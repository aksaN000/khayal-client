"use client";

import { apiFetch } from "./api";
import type { Category } from "./listing";
import type { ShowSummary } from "./show";

type Shows = { onView: ShowSummary[]; upcoming: ShowSummary[]; past: ShowSummary[] };

let cached: Promise<{ categories: Category[]; shows: ShowSummary[]; kinds: string[] | null }> | null = null;

export function loadCatalog() {
  cached ??= Promise.all([
    apiFetch<Category[]>("/categories").catch(() => [] as Category[]),
    apiFetch<Shows>("/shows").catch(() => ({ onView: [], upcoming: [], past: [] }) as Shows),
    apiFetch<{ kinds: string[] }>("/listings/facets").catch(() => null),
  ]).then(([categories, shows, facets]) => ({
    categories: categories.filter((category) => category.isActive !== false).sort((a, b) => (b.availableCount ?? 0) - (a.availableCount ?? 0)),
    shows: [...shows.onView, ...shows.upcoming, ...shows.past],
    // the kinds of work on offer (null when unknown), so a menu never points at an empty list
    kinds: facets?.kinds ?? null,
  }));
  return cached;
}
