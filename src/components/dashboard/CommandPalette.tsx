"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { NavGroup } from "./nav";

const SITE = [
  { href: "/", label: "Home page", description: "The public home of Khayal." },
  { href: "/listings", label: "Explore the collection", description: "Search and filter every live work." },
  { href: "/categories", label: "Categories", description: "All categories with cover works." },
  { href: "/rubai", label: "Ask Rubai", description: "Find art from four lines." },
];

// searchIn: lists the typed words can be searched in, offered after the matching pages ("Search people for ...")
export type PaletteSearch = { label: string; href: (q: string) => string; section: string };

export default function CommandPalette({ groups, open, onOpenChange, searchIn = [] }: { groups: NavGroup[]; open: boolean; onOpenChange: (open: boolean) => void; searchIn?: PaletteSearch[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const entries = useMemo(() => {
    const all = [
      ...groups.flatMap((group) => group.items.map((item) => ({ href: item.href, label: item.label, description: item.description, section: group.label }))),
      ...SITE.map((item) => ({ ...item, section: "Site" })),
    ];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    // a page whose name starts with the words comes first, then one whose name has them, then one whose description does
    const score = (entry: (typeof all)[number]) => {
      const label = entry.label.toLowerCase();
      if (label.startsWith(q)) return 0;
      if (label.includes(q)) return 1;
      return `${entry.description} ${entry.section}`.toLowerCase().includes(q) ? 2 : 3;
    };
    const pages = all
      .map((entry, index) => ({ entry, index, rank: score(entry) }))
      .filter((item) => item.rank < 3)
      .sort((a, b) => a.rank - b.rank || a.index - b.index)
      .map((item) => item.entry);
    const searches = query.trim().length >= 2 ? searchIn.map((s) => ({ href: s.href(query.trim()), label: `${s.label} for “${query.trim()}”`, description: "Open the list with these words already searched", section: s.section })) : [];
    return [...pages, ...searches];
  }, [groups, query, searchIn]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); if (!next) setQuery(""); }}>
      <DialogContent showCloseButton={false} className="top-[18%] translate-y-0 gap-0 p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Jump to a page</DialogTitle>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((i) => Math.min(entries.length - 1, i + 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((i) => Math.max(0, i - 1));
              } else if (event.key === "Enter" && entries[active]) {
                event.preventDefault();
                go(entries[active].href);
              }
            }}
            placeholder="Jump to a page or action..."
            aria-label="Search pages"
            // the input keeps focus and points at the highlighted result, so screen readers announce each one
            role="combobox"
            aria-expanded={entries.length > 0}
            aria-controls="palette-results"
            aria-activedescendant={entries[active] ? `palette-option-${active}` : undefined}
            aria-autocomplete="list"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none"
          />
          <kbd className="rounded border px-1.5 py-0.5 text-[11px] text-muted-foreground">Esc</kbd>
        </div>
        {entries.length === 0 && (
          <p role="status" className="px-5 py-8 text-center text-sm text-muted-foreground">
            No page matches &ldquo;{query}&rdquo;.
          </p>
        )}
        <ul id="palette-results" className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Pages">
          {entries.map((entry, index) => (
            <li
              key={entry.href}
              id={`palette-option-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => go(entry.href)}
              className="cursor-pointer"
            >
              <div className={cn("flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left", index === active && "bg-primary/12 ring-1 ring-primary/30")}>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{entry.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{entry.description}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
                  {entry.section}
                  {index === active && <CornerDownLeft className="size-3.5" aria-hidden />}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
