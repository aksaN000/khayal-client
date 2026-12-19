"use client";

import { ArrowRight, BadgeCheck, GalleryHorizontalEnd, Search, Sparkles } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Face } from "@/components/community/PostCard";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api";
import { type PersonCard, personLabel } from "@/lib/community";
import { artistOf, type Category, type Listing, type Page, thumbOf } from "@/lib/listing";
import { askRubai } from "@/lib/rubai";
import type { ShowSummary } from "@/lib/show";
import { cn } from "@/lib/utils";

type Result = { key: string; href: string; group: string; title: string; text: string; image?: string | null; face?: PersonCard; icon?: "show" | "rubai" | "all"; verified?: boolean };
type Shows = { onView: ShowSummary[]; upcoming: ShowSummary[]; past: ShowSummary[] };

let cached: Promise<{ categories: Category[]; shows: ShowSummary[] }> | null = null;
const basics = () =>
  (cached ??= Promise.all([apiFetch<Category[]>("/categories").catch(() => []), apiFetch<Shows>("/shows").catch(() => ({ onView: [], upcoming: [], past: [] }))]).then(([categories, shows]) => ({
    categories,
    shows: [...shows.onView, ...shows.upcoming, ...shows.past],
  })));

const matches = (q: string, ...values: (string | null | undefined)[]) => values.some((value) => value?.toLowerCase().includes(q));

export default function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ q: string; items: Result[] }>({ q: "", items: [] });
  const [start, setStart] = useState<Result[]>([]);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const q = query.trim();

  useEffect(() => {
    if (!open) return;
    let alive = true;
    basics().then(({ categories, shows }) => {
      if (!alive) return;
      setStart([
        ...shows
          .filter((show) => show.state !== "past")
          .slice(0, 2)
          .map((show) => ({ key: `s${show._id}`, href: `/shows/${show.slug}`, group: "Shows", title: show.title, text: show.state === "on-view" ? "On view now" : "Coming soon", image: show.cover?.thumb ?? show.cover?.url, icon: "show" as const })),
        ...categories
          .filter((category) => category.isActive !== false)
          .sort((a, b) => (b.availableCount ?? 0) - (a.availableCount ?? 0))
          .slice(0, 6)
          .map((category) => ({ key: `c${category._id}`, href: `/listings?category=${category.slug}`, group: "Popular categories", title: category.name, text: `${category.availableCount ?? 0} works` })),
      ]);
    });
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    if (q.length < 2) return;
    let alive = true;
    const timer = setTimeout(async () => {
      const needle = q.toLowerCase();
      const [works, people, { categories, shows }] = await Promise.all([
        apiFetch<Page<Listing>>(`/listings?search=${encodeURIComponent(q)}&limit=5`).catch(() => null),
        apiFetch<{ items: PersonCard[] }>(`/users/directory?type=everyone&limit=5&q=${encodeURIComponent(q)}`).catch(() => null),
        basics(),
      ]);
      if (!alive) return;
      const items: Result[] = [
        ...(works?.items ?? []).map((work) => ({ key: `w${work._id}`, href: `/listings/${work._id}`, group: "Works", title: work.title, text: [artistOf(work), work.category?.name].filter(Boolean).join(" · "), image: thumbOf(work.images[0]) })),
        ...(people?.items ?? []).map((person) => ({
          key: `p${person._id}`,
          href: person.hasShop && person.businessName ? `/artists/${person._id}` : `/people/${person._id}`,
          group: "Artists and studios",
          title: person.businessName ?? person.name,
          text: [personLabel(person), person.city].filter(Boolean).join(" · "),
          face: person,
          verified: person.isArtist,
        })),
        ...shows
          .filter((show) => matches(needle, show.title, show.subtitle, show.curator))
          .slice(0, 3)
          .map((show) => ({ key: `s${show._id}`, href: `/shows/${show.slug}`, group: "Shows", title: show.title, text: show.subtitle, image: show.cover?.thumb ?? show.cover?.url, icon: "show" as const })),
        ...categories
          .filter((category) => category.isActive !== false && matches(needle, category.name))
          .slice(0, 3)
          .map((category) => ({ key: `c${category._id}`, href: `/listings?category=${category.slug}`, group: "Categories", title: category.name, text: `${category.availableCount ?? 0} works` })),
      ];
      setResults({ q, items });
      setActive(0);
    }, 220);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [q]);

  const searching = q.length >= 2;
  const found = searching && results.q === q ? results.items : [];
  const actions: Result[] = searching
    ? [
        { key: "all", href: `/listings?search=${encodeURIComponent(q)}`, group: "More", title: `See all works for “${q}”`, text: "Browse the full results with filters", icon: "all" },
        { key: "rubai", href: "/rubai", group: "More", title: `Ask Rubai about “${q}”`, text: "For a feeling, a room or a budget rather than a name", icon: "rubai" },
      ]
    : [];
  const items = searching ? [...found, ...actions] : start;

  const go = (item: Result) => {
    if (item.icon === "rubai") askRubai(q);
    onOpenChange(false);
    setQuery("");
    router.push(item.href);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (active + (event.key === "ArrowDown" ? 1 : -1) + items.length) % Math.max(items.length, 1);
      setActive(next);
      listRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = items[active] ?? actions[0];
      if (item) go(item);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <DialogContent showCloseButton={false} className="top-[12vh] max-h-[76vh] translate-y-0 grid-cols-1 gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Search Khayal</DialogTitle>
        <DialogDescription className="sr-only">Search works, artists, studios, shows and categories</DialogDescription>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 80))}
            onKeyDown={onKeyDown}
            placeholder="Search works, artists, studios and shows"
            aria-label="Search Khayal"
            role="combobox"
            aria-expanded
            aria-controls="search-results"
            aria-activedescendant={items[active] ? `search-${items[active].key}` : undefined}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden rounded border px-1.5 text-[11px] text-muted-foreground sm:block">Esc</kbd>
        </div>
        <ul ref={listRef} id="search-results" role="listbox" className="max-h-[calc(76vh-3.5rem)] overflow-y-auto p-2">
          {searching && results.q !== q && found.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">Searching...</li>}
          {searching && results.q === q && found.length === 0 && <li className="px-3 pb-1 pt-4 text-center text-sm text-muted-foreground">Nothing by that name. Try Rubai below.</li>}
          {items.map((item, index) => {
            const heading = index === 0 || items[index - 1].group !== item.group ? item.group : null;
            return (
              <li key={item.key} role="presentation">
                {heading && <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{heading}</p>}
                <button
                  type="button"
                  id={`search-${item.key}`}
                  role="option"
                  aria-selected={index === active}
                  data-index={index}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(item)}
                  className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left", index === active && "bg-soft")}
                >
                  {item.face ? (
                    <Face name={item.face.businessName ?? item.face.name} image={item.face.image} size={36} />
                  ) : item.image ? (
                    <span className="relative size-9 shrink-0 overflow-hidden bg-mat">
                      <Image src={item.image} alt="" fill sizes="36px" className="object-cover" />
                    </span>
                  ) : (
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-soft text-muted-foreground">
                      {item.icon === "rubai" ? <Sparkles className="size-4 text-primary" /> : item.icon === "show" ? <GalleryHorizontalEnd className="size-4" /> : item.icon === "all" ? <ArrowRight className="size-4" /> : <Search className="size-4" />}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 truncate text-sm font-medium">
                      <span className="truncate">{item.title}</span>
                      {item.verified && <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-label="Verified" />}
                    </span>
                    {item.text && <span className="block truncate text-xs text-muted-foreground">{item.text}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
