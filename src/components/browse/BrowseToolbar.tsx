"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SORT_OPTIONS } from "@/lib/listing";
import { useQueryUpdater } from "./BrowseFilters";

export default function BrowseToolbar() {
  const params = useSearchParams();
  const update = useQueryUpdater();
  const [search, setSearch] = useState(params.get("search") ?? "");

  const urlSearch = params.get("search") ?? "";
  const [syncedSearch, setSyncedSearch] = useState(urlSearch);
  if (syncedSearch !== urlSearch) {
    setSyncedSearch(urlSearch);
    setSearch(urlSearch);
  }

  return (
    <div className="contents">
      <form
        role="search"
        className="relative w-full sm:w-auto"
        onSubmit={(event) => {
          event.preventDefault();
          update({ search: search.trim() || null });
        }}
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search titles, artists, mediums"
          aria-label="Search the collection"
          className="h-11 w-full rounded-full border border-foreground/35 bg-background pl-11 pr-5 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-80"
        />
      </form>
      <label>
        <span className="sr-only">Sort by</span>
        <select
          value={params.get("sort") ?? "newest"}
          onChange={(event) => update({ sort: event.target.value === "newest" ? null : event.target.value })}
          className="h-11 rounded-full border border-foreground/35 bg-background px-5 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
