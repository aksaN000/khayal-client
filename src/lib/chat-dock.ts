"use client";

import { useSyncExternalStore } from "react";

export type ChatFace = { name: string; image: string | null };
export type ChatWindow = { key: string; conversation: string | null; person: string | null; work: string | null; as: string | null; minimized: boolean; face: ChatFace | null };

const KEY = "khayal-chats";
const MAX = 3;
const NONE: ChatWindow[] = [];
let windows: ChatWindow[] | null = null;
const listeners = new Set<() => void>();

function read() {
  if (windows === null) {
    try {
      windows = JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as ChatWindow[];
    } catch {
      windows = [];
    }
  }
  return windows;
}

function write(next: ChatWindow[]) {
  windows = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // the windows still work for this page
  }
  for (const listener of listeners) listener();
}

const update = (key: string, change: Partial<ChatWindow>) => write(read().map((chat) => (chat.key === key ? { ...chat, ...change } : chat)));

// Small windows need room beside the page; phones open the full Messages page instead.
const FITS = "(min-width: 1024px)";
const ROOMY = "(min-width: 1536px)";
export const chatWindowsFit = () => typeof window !== "undefined" && window.matchMedia(FITS).matches;

function watchWidth(onChange: () => void) {
  const queries = [window.matchMedia(FITS), window.matchMedia(ROOMY)];
  for (const query of queries) query.addEventListener("change", onChange);
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

// How many windows fit side by side: none on small screens, two on laptops, three on wide screens.
export function useDockRoom() {
  return useSyncExternalStore(
    watchWidth,
    () => (window.matchMedia(ROOMY).matches ? 3 : window.matchMedia(FITS).matches ? 2 : 0),
    () => 0,
  );
}

export function openChat(to: { conversation?: string; person?: string; work?: string }, as: string | null) {
  const list = read();
  const found = list.find((chat) => chat.as === as && ((to.conversation && chat.conversation === to.conversation) || (to.person && chat.person === to.person)));
  if (found) {
    write([...list.filter((chat) => chat !== found), { ...found, minimized: false, work: to.work ?? found.work }]);
    return;
  }
  const chat: ChatWindow = {
    key: to.conversation ?? `${as ?? "me"}:${to.person}:${Date.now()}`,
    conversation: to.conversation ?? null,
    person: to.person ?? null,
    work: to.work ?? null,
    as,
    minimized: false,
    face: null,
  };
  const others = list.filter((item) => item.as !== as);
  const mine = [...list.filter((item) => item.as === as), chat].slice(-MAX);
  write([...others, ...mine]);
}

export const closeChat = (key: string) => write(read().filter((chat) => chat.key !== key));
export const toggleChat = (key: string) => write(read().map((chat) => (chat.key === key ? { ...chat, minimized: !chat.minimized } : chat)));
// A new chat that turns out to be one already open in another window joins it.
export function settleChat(key: string, conversation: string) {
  const list = read();
  const chat = list.find((item) => item.key === key);
  const twin = chat && list.find((item) => item !== chat && item.as === chat.as && item.conversation === conversation);
  if (twin) write(list.filter((item) => item !== chat).map((item) => (item === twin ? { ...item, minimized: false } : item)));
  else update(key, { conversation, work: null });
}
export const describeChat = (key: string, face: ChatFace) => {
  const chat = read().find((item) => item.key === key);
  if (chat && (chat.face?.name !== face.name || chat.face?.image !== face.image)) update(key, { face });
};
export const closeAllChats = () => write([]);

export function useChats() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => NONE,
  );
}
