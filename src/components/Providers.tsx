"use client";

import { ThemeProvider } from "next-themes";
import PwaSetup from "@/components/layout/PwaSetup";
import ScrollDirection from "@/components/layout/ScrollDirection";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DEFAULT_THEME, THEME_KEYS } from "@/lib/themes";

export default function Providers({ children }: { children: React.ReactNode }) {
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
        <ScrollDirection />
        <PwaSetup />
        {/* Messages come from the top. On wide screens they sit just below the 80px header, clear of the menu.
            On a phone they drop over the header strip, the way phone notifications do, so they cover neither the
            opening lines of the page nor the bottom bar; a swipe sends one away early. */}
        <Toaster position="top-center" offset={{ top: 92 }} mobileOffset={{ top: "calc(8px + env(safe-area-inset-top))" }} />
      </TooltipProvider>
    </ThemeProvider>
  );
}
