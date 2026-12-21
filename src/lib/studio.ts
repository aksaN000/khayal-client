"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useLiveEvent } from "./realtime";
import { authedFetch } from "./use-api";

export const STUDIO_PERMISSIONS = ["works", "orders", "messages", "posts", "shows", "team", "settings"] as const;
export type StudioPermission = (typeof STUDIO_PERMISSIONS)[number];

export const PERMISSION_INFO: Record<StudioPermission, { label: string; text: string }> = {
  works: { label: "Works", text: "Add, edit and remove the studio's works." },
  orders: { label: "Orders", text: "Ship orders, answer problems and see sales." },
  messages: { label: "Messages", text: "Read and answer messages to the studio." },
  posts: { label: "Posts and comments", text: "Share posts and reply to comments as the studio." },
  shows: { label: "Shows", text: "Curate shows for the studio." },
  team: { label: "Team", text: "Invite people, give roles and change roles." },
  settings: { label: "Studio settings", text: "Edit the name, story, logo and cover." },
};

// suspended: the team paused the studio; it is listed so members can see it and leave, but nobody acts as it
export type MyStudio = { _id: string; name: string; image: string | null; owner: boolean; roleName: string; permissions: StudioPermission[]; suspended?: boolean };

let studios: MyStudio[] | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function refreshStudios() {
  loading = authedFetch<MyStudio[]>("/studios/mine")
    .then((list) => {
      studios = list.filter((studio) => !studio.suspended);
    })
    .catch(() => {
      studios = [];
    })
    .finally(() => {
      loading = null;
      for (const listener of listeners) listener();
    });
  return loading;
}

export function resetStudios() {
  studios = null;
  for (const listener of listeners) listener();
}

export function useMyStudios(enabled = true) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      if (enabled && studios === null && !loading) refreshStudios();
      return () => listeners.delete(listener);
    },
    () => studios,
    () => null,
  );
}

export const canIn = (studio: MyStudio | undefined | null, permission: StudioPermission) => Boolean(studio?.permissions.includes(permission));

// A member's rights change when the owner edits their role, removes them or hands the studio over. Each of those sends
// a notification, so a live notification (or coming back to the tab) reloads the list if it was loaded.
let lastRefresh = 0;
function refreshIfLoaded() {
  if (studios === null || loading || Date.now() - lastRefresh < 15_000) return;
  lastRefresh = Date.now();
  refreshStudios();
}

export function useStudioUpkeep() {
  useLiveEvent((event) => {
    if (event.kind === "notification") refreshIfLoaded();
  });
  useEffect(() => {
    window.addEventListener("focus", refreshIfLoaded);
    return () => window.removeEventListener("focus", refreshIfLoaded);
  }, []);
}
