import { headers } from "next/headers";
import { apiFetch } from "./api";
import { auth, connectAuthDb } from "./auth";

export async function getServerSession() {
  await connectAuthDb();
  return auth.api.getSession({ headers: await headers() });
}

export async function serverToken() {
  await connectAuthDb();
  const result = await auth.api.getToken({ headers: await headers() }).catch(() => null);
  return result?.token ?? null;
}

export async function serverFetch<T>(path: string, init: RequestInit = {}) {
  return apiFetch<T>(path, { ...init, token: await serverToken() });
}
