"use client";

import { useSyncExternalStore } from "react";
import { extractPalette } from "@/components/art/inspector/palette";
import { apiFetch } from "./api";
import { COLOURS } from "./colours";

export type RubaiCard = { id: string; title: string; artist: string; studio: string; image: string; price: number; size: string; framed: boolean; type: string; why: string; available: boolean };

export type RubaiItem = { id: string; title: string; image: string | null; byline: string };
export type RubaiMessage = { role: "user" | "model"; text: string; cards?: RubaiCard[]; next?: string[]; error?: boolean; photo?: string; about?: RubaiItem };

// the work on screen right now, set by its page; attached unless the person takes it off to ask about something else
type Seeing = { item: RubaiItem | null; attached: boolean };
const NOTHING: Seeing = { item: null, attached: false };
let seeing: Seeing = NOTHING;
const seeingListeners = new Set<() => void>();

function setSeeing(next: Seeing) {
  seeing = next;
  seeingListeners.forEach((listener) => listener());
}

export const setRubaiItem = (item: RubaiItem | null) => setSeeing({ item, attached: Boolean(item) });
export const setRubaiAttached = (attached: boolean) => setSeeing({ ...seeing, attached: attached && Boolean(seeing.item) });

export function useRubaiSeeing() {
  return useSyncExternalStore(
    (listener) => {
      seeingListeners.add(listener);
      return () => seeingListeners.delete(listener);
    },
    () => seeing,
    () => NOTHING,
  );
}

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
  loaded = true;
  state = next;
  try {
    // a photo someone showed Rubai stays on screen only; it is never written to the browser's storage
    sessionStorage.setItem(KEY, JSON.stringify(next.messages.filter((m) => !m.error).map(({ photo: _photo, ...message }) => message)));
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
  load();
  const question = text.trim();
  if (!question || state.pending) return;
  const about = contextId && seeing.item?.id === contextId && !state.messages.some((m) => m.about?.id === contextId) ? seeing.item : null;
  const history: RubaiMessage[] = [...state.messages.filter((m) => !m.error), { role: "user", text: question, ...(about ? { about } : {}) }];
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
  if (last.photo) return lastPhoto ? sendPhoto(lastPhoto) : set({ ...state });
  return askRubai(last.text, contextId);
}

type PreparedPhoto = { data: string; preview: string; palette: { hex: string; share: number }[] };

// kept in memory only, so "Try again" works without asking for the photo twice
let lastPhoto: PreparedPhoto | null = null;

function shrink(bitmap: ImageBitmap, longest: number, quality: number) {
  const ratio = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

// The photo is made small in the browser and read once for this search; Khayal does not keep it.
export async function askRubaiWithPhoto(file: File) {
  if (state.pending) return;
  let prepared: PreparedPhoto;
  try {
    const bitmap = await createImageBitmap(file);
    const full = shrink(bitmap, 448, 0.82);
    const preview = shrink(bitmap, 220, 0.7);
    bitmap.close();
    const palette = (await extractPalette(full).catch(() => [])).map(({ hex, share }) => ({ hex, share }));
    prepared = { data: full.slice(full.indexOf(",") + 1), preview, palette };
  } catch {
    set({ messages: [...state.messages.filter((m) => !m.error), { role: "model", text: "That photo could not be opened. Please try a JPEG or PNG.", error: true }], pending: false });
    return;
  }
  lastPhoto = prepared;
  return sendPhoto(prepared);
}

const familyNames = (families: string[]) => {
  const names = families.map((family) => (COLOURS.find((colour) => colour.value === family)?.label ?? family).toLowerCase());
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
};

async function sendPhoto(photo: PreparedPhoto) {
  const history = [...state.messages.filter((m) => !m.error), { role: "user" as const, text: "Works that feel like this photo", photo: photo.preview }];
  set({ messages: history, pending: true });
  try {
    const data = await apiFetch<{ families: string[]; cards: RubaiCard[] }>("/rubai/photo", {
      method: "POST",
      body: JSON.stringify({ image: { mimeType: "image/jpeg", data: photo.data }, palette: photo.palette }),
    });
    const colours = data.families.length ? ` Its main colours read as ${familyNames(data.families)}.` : "";
    const text = data.cards.length ? `Here are works close to your photo, in colour, mood and composition.${colours}` : "I could not find works close to that photo. Try another one, or tell me what you like about it.";
    set({ messages: [...history, { role: "model", text, cards: data.cards, next: ["Show me more like these", "Only originals", "Something smaller"] }], pending: false });
  } catch (error) {
    set({ messages: [...history, { role: "model", text: (error as Error).message, error: true }], pending: false });
  }
}

export function clearRubai() {
  set(EMPTY);
}

export function openRubai(question?: string) {
  window.dispatchEvent(new CustomEvent<string | null>("rubai:open", { detail: question ?? null }));
}
