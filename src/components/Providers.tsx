"use client";

import { ThemeProvider } from "next-themes";
import { useSyncExternalStore } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DEFAULT_THEME, THEME_KEYS } from "@/lib/themes";

const PHONE = "(max-width: 639px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const phone = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  return (
    <ThemeProvider
      attribute="data-theme"
      themes={THEME_KEYS}
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
      storageKey="khayal-theme"
    >
      <TooltipProvider delayDuration={150}>
        {children}
        {/* below the 80px header on wide screens, so a message never covers the menu or blocks its clicks.
            On phones that spot is the opening line of the page, so messages rise from the bottom instead,
            just above the demo tour pill and the Rubai button. */}
        <Toaster
          position={phone ? "bottom-center" : "top-center"}
          offset={{ top: 92, bottom: 84 }}
          mobileOffset={phone ? { bottom: "calc(84px + var(--tabbar, 0px))" } : { top: 92 }}
        />
      </TooltipProvider>
    </ThemeProvider>
  );
}
