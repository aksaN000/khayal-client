"use client";

import { Check, ChevronDown, Palette } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { THEMES, type ThemeInfo } from "@/lib/themes";
import { cn } from "@/lib/utils";

function ThemeCard({ theme, active, onPick }: { theme: ThemeInfo; active: boolean; onPick: () => void }) {
  const { swatch } = theme;
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={active}
      className={cn(
        "flex flex-col overflow-hidden text-left outline outline-1 outline-black/15 transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring",
        active ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : "",
      )}
      style={{ background: swatch.bg, color: swatch.ink }}
    >
      <span className="flex items-center gap-3 p-3">
        <span className="flex size-14 flex-none items-center justify-center" style={{ background: swatch.surface }}>
          <span className="relative block h-[26px] w-[34px] overflow-hidden bg-[#3F5F7A]">
            <span className="absolute left-1 top-[3px] block size-[15px] rounded-full bg-[#C98B6B]" />
            <span className="absolute inset-x-0 bottom-0 block h-2 bg-[#2C3B47]" />
          </span>
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-1.5 text-xl leading-none" style={{ fontFamily: theme.font }}>
            {theme.name}
            {active && <Check className="size-4" aria-hidden />}
          </span>
          <span className="text-xs leading-snug" style={{ color: swatch.muted }}>
            {theme.description}
          </span>
        </span>
      </span>
      <span className="block h-1.5" style={{ background: swatch.accent }} />
    </button>
  );
}

// inside the phone menu a floating panel would cover the menu's own header, so the themes open in place, inside the menu
export default function ThemePicker({ className, inline = false }: { className?: string; inline?: boolean }) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);


  const current = THEMES.find((item) => item.key === theme) ?? THEMES[0];
  const groups = [
    { label: "Light", items: THEMES.filter((item) => item.group === "light") },
    { label: "Dark", items: THEMES.filter((item) => item.group === "dark") },
  ];

  if (inline) {
    return (
      <div className={className}>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex h-11 w-full items-center justify-between rounded-lg px-3 text-[15px] font-medium hover:bg-soft"
        >
          <span className="flex items-center gap-3">
            <Palette className="size-4 text-primary" aria-hidden /> Theme
          </span>
          <span className="flex items-center gap-2 text-sm">
            {mounted ? current.name : ""}
            <span className="flex size-7 items-center justify-center rounded-full bg-mat shadow-[inset_0_0_0_1px_rgb(128_128_128/0.35)]">
              <span className="size-2.5 rounded-full bg-primary" />
            </span>
            <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
          </span>
        </button>
        {open && (
          // the list opens below the menu's last rows, so it is brought into view rather than left under the fold
          <div ref={(node) => node?.scrollIntoView({ block: "nearest", behavior: "smooth" })} className="mt-2 flex flex-col gap-4 px-1 pb-2">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="eyebrow mb-2 text-[11px] text-muted-foreground">{group.label}</p>
                <div className="grid gap-2.5">
                  {group.items.map((item) => (
                    <ThemeCard key={item.key} theme={item} active={mounted && item.key === current.key} onPick={() => setTheme(item.key)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={mounted ? `Theme: ${current.name}` : "Theme"}
          className={cn("flex h-10 items-center gap-2 rounded-full border pl-1.5 pr-3 text-sm transition-colors hover:bg-soft", className)}
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-mat shadow-[inset_0_0_0_1px_rgb(128_128_128/0.35)]">
            <span className="size-2.5 rounded-full bg-primary" />
          </span>
          <ChevronDown className="size-3.5" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={12}
        aria-label="Choose a theme"
        className="max-h-[min(76vh,720px)] w-[600px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-none p-6"
      >
        <div className="mb-1.5 flex items-baseline justify-between gap-4">
          <h2 className="text-3xl">Choose your light</h2>
          <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-full border px-5 text-sm hover:bg-soft">
            Done
          </button>
        </div>
        <p className="mb-5 text-sm text-muted-foreground">Every theme is tested so paintings still look true. Your choice is remembered on this device.</p>
        {groups.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p className="eyebrow mb-2.5 text-[11px] text-muted-foreground">{group.label}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <ThemeCard key={item.key} theme={item} active={mounted && item.key === current.key} onPick={() => setTheme(item.key)} />
              ))}
            </div>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}
