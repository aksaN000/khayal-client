import { studioIdFrom } from "./workspace";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const PUBLIC_REVALIDATE_SECONDS = 60;

export async function apiFetch<T>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<T> {
  const { token, headers, ...rest } = init;
  const publicRead = !token && (rest.method ?? "GET").toUpperCase() === "GET" && typeof window === "undefined";
  const studio = token && typeof window !== "undefined" ? studioIdFrom(window.location.pathname) : null;
  const merged: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(studio ? { "x-act-as": studio } : {}),
    ...(headers as Record<string, string> | undefined),
  };
  // an explicit empty x-act-as means "as myself", even on a studio's dashboard
  if (merged["x-act-as"] === "") delete merged["x-act-as"];
  const res = await fetch(`${API_URL}${path}`, {
    // every public read shares one tag, so switching between Demo and Live can refresh them all at once
    ...(publicRead ? { next: { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: ["public"] } } : { cache: "no-store" as const }),
    ...rest,
    headers: merged,
  }).catch((error: Error) => {
    // the browser's own "Failed to fetch" means the request never arrived; say that in plain words
    if (error.name === "AbortError") throw error;
    throw new ApiError(0, "Khayal could not be reached. Check your connection and try again.");
  });

  const body = await res.json().catch(() => null);
  if (!res.ok || body?.success === false) {
    throw new ApiError(res.status, body?.message ?? "Something went wrong, please try again");
  }
  return (body && typeof body === "object" && "success" in body ? body.data : body) as T;
}
