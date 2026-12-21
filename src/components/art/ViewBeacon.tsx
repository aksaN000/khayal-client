"use client";

import { useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { getApiToken } from "@/lib/use-api";

export default function ViewBeacon({ listingId }: { listingId: string }) {
  const { data: session, isPending } = useSession();
  const signedIn = Boolean(session);
  useEffect(() => {
    // wait to know who is looking: a token is only asked for when someone is signed in (asking without one fails noisily)
    if (isPending) return;
    const key = `khayal-viewed-${listingId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    (signedIn ? getApiToken().catch(() => null) : Promise.resolve(null))
      .then((token) => apiFetch(`/listings/${listingId}/view`, { method: "POST", token }))
      .catch(() => null);
  }, [listingId, isPending, signedIn]);
  return null;
}
