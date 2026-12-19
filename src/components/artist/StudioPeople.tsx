"use client";

import { BadgeCheck, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Face } from "@/components/community/PostCard";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ArtistSummary } from "@/components/home/Sections";

type Person = NonNullable<ArtistSummary["team"]>[number];

const INLINE = 4;

function PersonLink({ person, size }: { person: Person; size: number }) {
  return (
    <Link href={`/people/${person._id}`} className="group flex min-w-0 items-center gap-2.5">
      <Face name={person.name} image={person.image} size={size} />
      <span className="min-w-0 text-sm">
        <span className="flex items-center gap-1 font-semibold">
          <span className="truncate group-hover:underline">{person.name}</span>
          {person.isArtist && <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-label="Verified artist" />}
        </span>
        {person.roleName && <span className="block truncate text-xs text-muted-foreground">{person.roleName}</span>}
      </span>
    </Link>
  );
}

export default function StudioPeople({ team, studioName }: { team: Person[]; studioName: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = team.filter((p) => !q || p.name.toLowerCase().includes(q) || p.roleName?.toLowerCase().includes(q));

  return (
    <div className="mt-6">
      <h2 className="eyebrow font-sans text-xs font-semibold text-muted-foreground">The people</h2>
      <ul className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        {team.slice(0, INLINE).map((person) => (
          <li key={person._id}>
            <PersonLink person={person} size={40} />
          </li>
        ))}
        {team.length > INLINE && (
          <li>
            <button type="button" onClick={() => setOpen(true)} className="rounded-full border px-4 py-2 text-sm font-semibold hover:bg-soft">
              See all {team.length}
            </button>
          </li>
        )}
      </ul>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] grid-cols-1 overflow-hidden sm:max-w-md">
          <DialogHeader>
            <DialogTitle>The people behind {studioName}</DialogTitle>
            <DialogDescription>
              {team.length} {team.length === 1 ? "person" : "people"} on the team
            </DialogDescription>
          </DialogHeader>
          {team.length > 8 && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or role"
                aria-label="Search the team"
                className="h-9 w-full rounded-full border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          )}
          <ul className="-mx-2 flex max-h-[55vh] flex-col overflow-y-auto px-2">
            {shown.map((person) => (
              <li key={person._id} className="border-b py-3 last:border-0">
                <PersonLink person={person} size={44} />
              </li>
            ))}
            {shown.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No one by that name or role.</li>}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
