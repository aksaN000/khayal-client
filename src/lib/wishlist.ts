"use client";

import { authedFetch, sendJson } from "./use-api";

let cache: Promise<Set<string>> | null = null;

export function savedIds() {
  cache ??= authedFetch<string[]>("/wishlist/ids")
    .then((ids) => new Set(ids))
    .catch(() => {
      cache = null;
      return new Set<string>();
    });
  return cache;
}

export async function toggleSaved(id: string, saved: boolean) {
  await sendJson(`/wishlist/${id}`, saved ? "DELETE" : "POST");
  const ids = await savedIds();
  if (saved) ids.delete(id);
  else ids.add(id);
  return !saved;
}

export function resetSaved() {
  cache = null;
}
