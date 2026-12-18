export type WelcomeKind = "google" | "back" | "new";

export function withWelcome(path: string, kind: WelcomeKind) {
  const url = new URL(path, window.location.origin);
  url.searchParams.set("welcome", kind);
  return `${url.pathname}${url.search}${url.hash}`;
}
