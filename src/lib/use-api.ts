"use client";

import { authClient } from "./auth-client";
import { apiFetch } from "./api";

let cached: { token: string; expiresAt: number } | null = null;

// requests that start together wait for the same token, so a burst of clicks asks the sign-in service only once
let pending: Promise<string> | null = null;

// A busy sign-in service (429) is not the same as being logged out: wait a moment and ask once more,
// and if it is still busy, say so instead of asking someone who is logged in to log in.
async function fetchToken(retry = true): Promise<string> {
  const { data, error } = await authClient.token();
  if (data?.token) return data.token;
  if (error?.status === 429) {
    if (retry) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return fetchToken(false);
    }
    throw new Error("Khayal is busy for a moment. Please try again in a few seconds.");
  }
  throw new Error("Please log in to continue");
}

export async function getApiToken() {
  if (cached && cached.expiresAt > Date.now()) return cached.token;
  pending ??= fetchToken()
    .then((token) => {
      cached = { token, expiresAt: Date.now() + 12 * 60 * 1000 };
      return token;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function clearApiToken() {
  cached = null;
  pending = null;
}

// Any successful change tells the page, so counts such as the sidebar badges catch up straight away.
export const CHANGED_EVENT = "khayal:changed";

export async function authedFetch<T>(path: string, init: RequestInit = {}) {
  const result = await apiFetch<T>(path, { ...init, token: await getApiToken() });
  if (init.method && init.method !== "GET" && typeof window !== "undefined") window.dispatchEvent(new Event(CHANGED_EVENT));
  return result;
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
