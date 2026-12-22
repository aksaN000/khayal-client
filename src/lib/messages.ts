"use client";

import { useSyncExternalStore } from "react";
import type { PersonCard } from "./community";
import { authedFetch } from "./use-api";

export type MessagePerson = Omit<PersonCard, "isYou">;
export type MessageWork = { _id: string; title: string; image: string };
export type MessagePhoto = { url: string; thumb: string };
export type Reaction = { emoji: string; count: number; mine: boolean };
export type Message = {
  _id: string;
  seq: number;
  mine: boolean;
  by: string | null;
  byYou: boolean;
  text: string;
  work: MessageWork | null;
  images: MessagePhoto[];
  replyTo: { seq: number; text: string; mine: boolean } | null;
  reactions: Reaction[];
  edited: boolean;
  unsent: boolean;
  canEdit: boolean;
  canUnsend: boolean;
  createdAt: string;
};
export type ConversationState = { pinned: boolean; muted: boolean; archived: boolean };
export type Conversation = { _id: string; person: MessagePerson; lastMessage: { text: string; mine: boolean; at: string } | null; unread: number } & ConversationState;
export type Thread = {
  _id: string;
  person: MessagePerson;
  canReply: boolean;
  reason: string | null;
  blockedByYou: boolean;
  theirReadSeq: number;
  hasMore: boolean;
  messages: Message[];
  changed: Message[];
  now: string;
} & ConversationState;

export const REACTIONS = ["❤️", "👍", "😂", "😮", "😢", "🙏"] as const;
export type Opening = { person: MessagePerson; conversationId: string | null; canMessage: boolean; reason: string | null; blockedByYou: boolean; work: MessageWork | null };

export const POLL_THREAD_MS = 4000;

export const pollDelay = (quietPolls: number) => (quietPolls < 15 ? POLL_THREAD_MS : quietPolls < 45 ? 10_000 : 20_000);
export const POLL_INBOX_MS = 15000;
export const POLL_BADGE_MS = 30000;

export type UnreadCounts = { count: number; studios: Record<string, number> };

let unread: UnreadCounts = { count: 0, studios: {} };
const EMPTY: UnreadCounts = { count: 0, studios: {} };
const listeners = new Set<() => void>();

export function refreshUnread() {
  return authedFetch<UnreadCounts>("/messages/unread")
    .then((next) => {
      const studios = next.studios ?? {};
      if (next.count === unread.count && JSON.stringify(studios) === JSON.stringify(unread.studios)) return;
      unread = { count: next.count, studios };
      for (const listener of listeners) listener();
    })
    .catch(() => null);
}

export function useUnreadCounts() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => unread,
    () => EMPTY,
  );
}

// Unread conversations for whoever the person is acting as.
export const unreadFor = (counts: UnreadCounts, studioId: string | null | undefined) => (studioId ? (counts.studios[studioId] ?? 0) : counts.count);

export const newClientId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;

export const messagesPath = (to: { conversation?: string; person?: string; work?: string }, base = "/messages") => {
  const params = new URLSearchParams();
  if (to.conversation) params.set("c", to.conversation);
  if (to.person) params.set("to", to.person);
  if (to.work) params.set("work", to.work);
  const query = params.toString();
  return query ? `${base}?${query}` : base;
};

export const personHref = (person: Pick<MessagePerson, "_id" | "hasShop" | "businessName">) => (person.hasShop && person.businessName ? `/artists/${person._id}` : `/people/${person._id}`);

// one clock across Khayal: 24 hours, two digits, Dhaka time, on the server and in the browser alike
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" });
const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Dhaka" });

export const messageTime = (value: string) => time.format(new Date(value));

export function dayLabel(value: string) {
  const date = new Date(value);
  const today = new Date();
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((start(today) - start(date)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return day.format(date);
}
