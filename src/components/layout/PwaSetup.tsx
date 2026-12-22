"use client";

import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { listenForInstall } from "@/lib/pwa";

// the page colour of the theme in use, as the phone's status bar colour
function paintStatusBar() {
  const colour = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
  if (!colour) return;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  if (meta.content !== colour) meta.content = colour;
}

// The app side of the site: the offline-page service worker, catching Chrome's install offer for the menu,
// and keeping the phone's status bar in the page colour of whichever theme is chosen.
export default function PwaSetup() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    listenForInstall();
    // local dev serves changing files; a worker there would only get in the way
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    // the theme attribute on <html> is the source of truth: repaint the moment it changes, without waiting for a reload
    const observer = new MutationObserver(paintStatusBar);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style", "class"] });
    return () => observer.disconnect();
  }, []);

  // also after a theme change through React and after each page change, in case anything replaced the tag
  useEffect(() => {
    const frame = requestAnimationFrame(paintStatusBar);
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme, pathname]);

  return null;
}
