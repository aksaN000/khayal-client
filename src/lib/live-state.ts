"use client";

import { useState, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version += 1;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLiveVersion() {
  return useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
}

function useMountVersion() {
  const [mounted] = useState(() => version);
  return mounted;
}

type FollowChange = { id: string; now: boolean; at: number };
const followLog: FollowChange[] = [];
const latestFollow = new Map<string, boolean>();

export function recordFollow(id: string, now: boolean) {
  latestFollow.set(id, now);
  followLog.push({ id, now, at: version + 1 });
  emit();
}

function followDelta(since: number, only?: string) {
  const first = new Map<string, boolean>();
  for (const change of followLog) {
    if (change.at <= since || (only && change.id !== only)) continue;
    if (!first.has(change.id)) first.set(change.id, !change.now);
  }
  let delta = 0;
  for (const [id, before] of first) delta += (latestFollow.get(id) ? 1 : 0) - (before ? 1 : 0);
  return delta;
}

export function useFollowing(id: string, initial: boolean) {
  return useSyncExternalStore(
    subscribe,
    () => latestFollow.get(id) ?? initial,
    () => initial,
  );
}

export function useFollowerCount(id: string, initial: number) {
  const since = useMountVersion();
  return useSyncExternalStore(
    subscribe,
    () => Math.max(0, initial + followDelta(since, id)),
    () => initial,
  );
}

export function useMyFollowingCount(initial: number) {
  const since = useMountVersion();
  return useSyncExternalStore(
    subscribe,
    () => Math.max(0, initial + followDelta(since)),
    () => initial,
  );
}

const appreciations = new Map<string, { on: boolean; count: number }>();

export function recordAppreciation(key: string, on: boolean, count: number) {
  appreciations.set(key, { on, count });
  emit();
}

export function useAppreciation(key: string, initial: { on: boolean; count: number }) {
  const stored = useSyncExternalStore(
    subscribe,
    () => appreciations.get(key),
    () => undefined,
  );
  return stored ?? initial;
}

const saved = new Map<string, boolean>();

export function resetLiveState() {
  followLog.length = 0;
  latestFollow.clear();
  appreciations.clear();
  saved.clear();
  emit();
}

export function recordSaved(id: string, on: boolean) {
  saved.set(id, on);
  emit();
}

export function useSavedOverride(id: string) {
  return useSyncExternalStore(
    subscribe,
    () => saved.get(id),
    () => undefined,
  );
}
