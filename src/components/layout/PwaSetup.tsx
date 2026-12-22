"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { listenForInstall } from "@/lib/pwa";

// The app side of the site: the offline-page service worker, catching Chrome's install offer for the menu,
// and keeping the phone's status bar in the page colour of whichever theme is chosen.
export default function PwaSetup() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    listenForInstall();
    // local dev serves changing files; a worker there would only get in the way
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    // the theme attribute is set in the same tick; read the colour once it has applied
    const frame = requestAnimationFrame(() => {
      const colour = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
      if (!colour) return;
      document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => (meta.content = colour));
    });
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme]);

  return null;
}
