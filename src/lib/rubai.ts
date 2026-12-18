"use client";

import { useSyncExternalStore } from "react";
import { apiFetch } from "./api";

export type RubaiCard = { id: string; title: string; artist: string; studio: string; image: string; price: number; size: string; framed: boolean; type: string; why: string; available: boolean };

export type RubaiMessage = { role: "user" | "model"; text: string; cards?: RubaiCard[]; next?: string[]; error?: boolean };

type State = { messages: RubaiMessage[]; pending: boolean };

const KEY = "khayal-rubai";
const EMPTY: State = { messages: [], pending: false };
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as RubaiMessage[] | null;
    if (Array.isArray(saved)) state = { messages: saved.slice(-30), pending: false };
  } catch {
    state = EMPTY;
  }
}

function set(next: State) {
  state = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next.messages.filter((m) => !m.error)));
  } catch {
    // Storage can be full or blocked; the chat still works for this page.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useRubai() {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => EMPTY,
  );
}

const forModel = (message: RubaiMessage) =>
  message.role === "model" && message.cards?.length ? `${message.text}\n${message.cards.map((card) => `[[work:${card.id}|${card.why}]]`).join("\n")}` : message.text;

export async function askRubai(text: string, contextId?: string | null) {
  const question = text.trim();
  if (!question || state.pending) return;
  const history = [...state.messages.filter((m) => !m.error), { role: "user" as const, text: question }];
  set({ messages: history, pending: true });
  try {
    const data = await apiFetch<{ reply: string; cards: RubaiCard[]; next: string[] }>("/rubai/chat", {
      method: "POST",
      body: JSON.stringify({ messages: history.slice(-12).map((m) => ({ role: m.role, text: forModel(m).slice(0, 2000) })), contextId: contextId ?? null }),
    });
    set({ messages: [...history, { role: "model", text: data.reply, cards: data.cards, next: data.next }], pending: false });
  } catch (error) {
    set({ messages: [...history, { role: "model", text: (error as Error).message, error: true }], pending: false });
  }
}

export function retryRubai(contextId?: string | null) {
  const messages = state.messages.filter((m) => !m.error);
  const last = messages.at(-1);
  if (!last || last.role !== "user") return;
  state = { messages: messages.slice(0, -1), pending: false };
  return askRubai(last.text, contextId);
}

export function clearRubai() {
  set(EMPTY);
}
