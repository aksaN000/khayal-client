"use client";

import { useRef } from "react";

// Radix returns focus to its own trigger, but most of Khayal's dialogs and drawers are opened from code (a row,
// a shortcut, a card), and then focus fell back to the top of the page on close. The element that had focus when
// the content opened gets it back, so a keyboard user carries on from where they were.
//
// A field inside a dialog can take focus (autoFocus) before the dialog reports that it opened, so the page keeps
// note of the last element focused outside any dialog, and that is the one returned to.
let lastOutside: HTMLElement | null = null;
if (typeof document !== "undefined") {
  document.addEventListener(
    "focusin",
    (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && !target.closest("[role=dialog], [role=alertdialog]")) lastOutside = target;
    },
    true,
  );
}

export function useReturnFocus(handlers: { onOpenAutoFocus?: (event: Event) => void; onCloseAutoFocus?: (event: Event) => void }) {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (event: Event) => {
      opener.current = lastOutside;
      handlers.onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event: Event) => {
      handlers.onCloseAutoFocus?.(event);
      // Radix skips the open event when a field inside already took focus; the page-wide note still has the opener
      const target = opener.current ?? lastOutside;
      opener.current = null;
      if (event.defaultPrevented) return;
      if (target && target !== document.body && target.isConnected) {
        event.preventDefault();
        target.focus();
      }
    },
  };
}
