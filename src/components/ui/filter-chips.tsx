"use client";

import { cn } from "@/lib/utils";

export type ChipOption<T extends string> = { value: T; label: string; count?: number };

// One row of filter chips, the same everywhere: a single row that scrolls sideways on a phone (with a shade at
// the edge that has more), wrapping on wider screens; one chip is chosen at a time.
export default function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    // a set of pressed and unpressed buttons: Tab moves between them, which is what a filter row needs
    <div role="group" aria-label={label} className={cn("chip-row scroll-shade-x [--shade-base:var(--background)]", className)}>
      {options.map((option) => {
        const chosen = option.value === value;
        return (
          <button
            key={option.value || "all"}
            type="button"
            aria-pressed={chosen}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors",
              chosen ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
            )}
          >
            {option.label}
            {option.count !== undefined && <span className={cn("tabular-nums text-xs", chosen ? "opacity-80" : "text-muted-foreground")}>{option.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
