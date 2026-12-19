"use client";

import { authClient } from "./auth-client";
import { apiFetch } from "./api";

let cached: { token: string; expiresAt: number } | null = null;

export async function getApiToken() {
  if (cached && cached.expiresAt > Date.now()) return cached.token;
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Please log in to continue");
  cached = { token: data.token, expiresAt: Date.now() + 12 * 60 * 1000 };
  return data.token;
}

export function clearApiToken() {
  cached = null;
}

export async function authedFetch<T>(path: string, init: RequestInit = {}) {
  return apiFetch<T>(path, { ...init, token: await getApiToken() });
}

// Signed-in readers send their token so the API applies their blocks and privacy (and skips the shared cache);
// visitors read the public copy.
export function viewerFetch<T>(path: string, signedIn: boolean, init: RequestInit = {}) {
  return signedIn ? authedFetch<T>(path, init) : apiFetch<T>(path, init);
}

// actAs: a studio id, "" for yourself, or undefined to follow the page you are on
export const actAsInit = (actAs?: string | null): RequestInit => (actAs === undefined || actAs === null ? {} : { headers: { "x-act-as": actAs } });

export function sendJson<T>(path: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown, actAs?: string | null) {
  return authedFetch<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body), ...actAsInit(actAs) });
}
