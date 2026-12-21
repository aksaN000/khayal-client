"use client";

import { useSyncExternalStore } from "react";
import { canIn, type MyStudio, type StudioPermission, useMyStudios } from "./studio";

const KEY = "khayal-as";
let current: string | null | undefined;
const listeners = new Set<() => void>();

function read() {
  if (current === undefined) {
    try {
      current = localStorage.getItem(KEY);
    } catch {
      current = null;
    }
  }
  return current;
}

export const currentIdentity = () => read();

export function setIdentity(id: string | null) {
  if (read() === id) return;
  current = id;
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {
    // private mode: the choice lasts for this page only
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// The studio the person is using Khayal as, or null for themselves.
export function useIdentity(): MyStudio | null {
  const id = useSyncExternalStore(subscribe, read, () => null);
  const studios = useMyStudios(Boolean(id));
  return (id && studios?.find((studio) => studio._id === id)) || null;
}

// False while a chosen studio is still being looked up, so nothing acts for the wrong account meanwhile.
export function useIdentityReady() {
  const id = useSyncExternalStore(subscribe, read, () => null);
  const studios = useMyStudios(Boolean(id));
  return id === null || studios !== null;
}

// The studio to act for when its role allows this kind of action.
export function useVoice(permission: StudioPermission) {
  const studio = useIdentity();
  return canIn(studio, permission) ? studio : null;
}

// The chosen studio when your role there does not cover this kind of action, so you act as yourself.
export function useHeldBack(permission: StudioPermission) {
  const studio = useIdentity();
  return studio && !canIn(studio, permission) ? studio : null;
}

// Who your messages go out as: the chosen studio when your role answers its messages, otherwise yourself.
export function useMessagingAs() {
  return { studio: useVoice("messages"), held: useHeldBack("messages") };
}
