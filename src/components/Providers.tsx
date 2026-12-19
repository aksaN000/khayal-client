"use client";

import { ThemeProvider } from "next-themes";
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
        {/* below the 80px header, so a message never covers the menu or blocks its clicks */}
        <Toaster position="top-center" offset={{ top: 92 }} mobileOffset={{ top: 92 }} />
      </TooltipProvider>
    </ThemeProvider>
  );
}
