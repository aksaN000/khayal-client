"use client";

import { useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { getApiToken } from "@/lib/use-api";

export default function ViewBeacon({ listingId }: { listingId: string }) {
  useEffect(() => {
    const key = `khayal-viewed-${listingId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    getApiToken()
      .catch(() => null)
      .then((token) => apiFetch(`/listings/${listingId}/view`, { method: "POST", token }))
      .catch(() => null);
  }, [listingId]);
  return null;
}
