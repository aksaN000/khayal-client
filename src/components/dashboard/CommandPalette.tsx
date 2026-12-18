"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { NavGroup } from "./nav";

const SITE = [
  { href: "/", label: "Home page", description: "The public home of Khayal." },
  { href: "/listings", label: "Browse the collection", description: "Search and filter every live work." },
  { href: "/categories", label: "Categories", description: "All categories with cover works." },
  { href: "/rubai", label: "Ask Rubai", description: "Find art from four lines." },
];

export default function CommandPalette({ groups, open, onOpenChange }: { groups: NavGroup[]; open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const entries = useMemo(() => {
    const all = [
      ...groups.flatMap((group) => group.items.map((item) => ({ href: item.href, label: item.label, description: item.description, section: group.label }))),
      ...SITE.map((item) => ({ ...item, section: "Site" })),
    ];
    const q = query.trim().toLowerCase();
    return q ? all.filter((entry) => `${entry.label} ${entry.description} ${entry.section}`.toLowerCase().includes(q)) : all;
  }, [groups, query]);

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
            className="h-14 flex-1 bg-transparent text-[15px] outline-none"
          />
          <kbd className="rounded border px-1.5 py-0.5 text-[11px] text-muted-foreground">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Pages">
          {entries.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">No page matches &ldquo;{query}&rdquo;.</li>}
          {entries.map((entry, index) => (
            <li key={entry.href} role="option" aria-selected={index === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(index)}
                onClick={() => go(entry.href)}
                className={cn("flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left", index === active && "bg-soft")}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{entry.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{entry.description}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
                  {entry.section}
                  {index === active && <CornerDownLeft className="size-3.5" aria-hidden />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
