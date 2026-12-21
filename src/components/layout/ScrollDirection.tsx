"use client";

import { useEffect } from "react";

// Marks the page while it scrolls down (html[data-scroll="down"]), so the floating buttons on a phone
// (Ask Rubai, the walk-through pill) can step aside while you read and come back when you scroll up or stop.
export default function ScrollDirection() {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let rest: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 8 && y > 160) root.dataset.scroll = "down";
      else if (y < last - 8) delete root.dataset.scroll;
      last = y;
      clearTimeout(rest);
      rest = setTimeout(() => delete root.dataset.scroll, 900);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(rest);
      delete root.dataset.scroll;
    };
  }, []);
  return null;
}
