"use client";

import type { PubSubClient, TokenRequest } from "@ably/pubsub-device";
import { useEffect, useRef } from "react";
import { authedFetch } from "./use-api";

export type LiveEvent = { kind: "message" | "read" | "notification" | "typing"; conversationId?: string; by?: string; from?: string };

let client: PubSubClient | null = null;
let owner: string | null = null;
let connected = false;
const listeners = new Set<(event: LiveEvent) => void>();

export const isLive = () => connected;

export async function startLive(userId: string) {
  if (owner === userId) return;
  stopLive();
  owner = userId;
  const { createClient } = await import("@ably/pubsub-device");
  if (owner !== userId) return;
  client = createClient({
    clientId: userId,
    authCallback: (_params, callback) => {
      authedFetch<TokenRequest>("/realtime/token")
        .then((request) => callback(null, request))
        .catch((error: Error) => callback(error.message, null));
    },
  });
  client.connection.on((change) => {
    connected = change.current === "connected";
  });
  client.channels.get(`user:${userId}`).subscribe("update", (message) => {
    const event = message.data as LiveEvent;
    for (const listener of listeners) listener(event);
  });
}

export function stopLive() {
  client?.close();
  client = null;
  owner = null;
  connected = false;
}

export function useLiveEvent(handler: (event: LiveEvent) => void) {
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => {
    const listener = (event: LiveEvent) => latest.current(event);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
}
