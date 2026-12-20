import { headers } from "next/headers";
import { cache } from "react";
import { apiFetch } from "./api";
import { auth, connectAuthDb } from "./auth";

export const getServerSession = cache(async () => {
  await connectAuthDb();
  return auth.api.getSession({ headers: await headers() });
});

export const serverToken = cache(async () => {
  await connectAuthDb();
  const result = await auth.api.getToken({ headers: await headers() }).catch(() => null);
  return result?.token ?? null;
});

export async function serverFetch<T>(path: string, init: RequestInit = {}) {
  return apiFetch<T>(path, { ...init, token: await serverToken() });
}
