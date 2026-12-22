"use client";

import { useSyncExternalStore } from "react";

// Installing Khayal as an app. Chrome on Android (and desktop) offers its own install dialog once, early in the
// visit, through "beforeinstallprompt"; it is kept here so the menu's "Install the app" row can open it later.
// iPhone and iPad never offer one, so the row explains the two Share steps instead; Safari on a Mac has File > Add to Dock.
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export type InstallState = "installed" | "prompt" | "ios" | "mac" | "none";

let deferred: InstallPrompt | null = null;
let installedNow = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

let listening = false;

export function listenForInstall() {
  if (listening) return;
  listening = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as InstallPrompt;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installedNow = true;
    notify();
  });
}

function standalone() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function snapshot(): InstallState {
  if (installedNow || standalone()) return "installed";
  if (deferred) return "prompt";
  // iPadOS reports itself as a Mac; a touch screen tells them apart
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
  if (ios) return "ios";
  // Safari on a Mac (Chrome and Edge there fire the prompt above instead)
  const macSafari = navigator.userAgent.includes("Macintosh") && /Version\/[\d.]+.*Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Firefox/.test(navigator.userAgent);
  return macSafari ? "mac" : "none";
}

export function useInstallState() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot,
    () => "none" as InstallState,
  );
}

export async function promptInstall() {
  if (!deferred) return;
  const event = deferred;
  deferred = null;
  await event.prompt();
  await event.userChoice;
  notify();
}
