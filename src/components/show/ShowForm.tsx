"use client";

import { ArrowDown, ArrowUp, MapPin, Monitor, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { type Listing, type Page, thumbOf } from "@/lib/listing";
import type { Show, ShowFormat } from "@/lib/show";
import { cn } from "@/lib/utils";

export type PickedWork = { _id: string; title: string; thumb: string };
export type ShowDraft = {
  title: string;
  subtitle: string;
  statement: string;
  opensAt: string;
  closesAt: string;
  format: ShowFormat;
  venueName: string;
  venueAddress: string;
  venueCity: string;
  venueMap: string;
  receptionAt: string;
  receptionNote: string;
  works: PickedWork[];
};

const dateInput = (value: string | null | undefined) => (value ? new Date(value).toISOString().slice(0, 10) : "");
// datetime-local works in the browser's time, which for Khayal's curators is Dhaka time
const timeInput = (value: string | null | undefined) => {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export const EMPTY_SHOW: ShowDraft = {
  title: "",
  subtitle: "",
  statement: "",
  opensAt: dateInput(new Date().toISOString()),
  closesAt: "",
  format: "online",
  venueName: "",
  venueAddress: "",
  venueCity: "",
  venueMap: "",
  receptionAt: "",
  receptionNote: "",
  works: [],
};

export const draftOf = (show: Show): ShowDraft => ({
  title: show.title,
  subtitle: show.subtitle,
  statement: show.statement,
  opensAt: dateInput(show.opensAt),
  closesAt: dateInput(show.closesAt),
  format: show.format,
  venueName: show.venue?.name ?? "",
  venueAddress: show.venue?.address ?? "",
  venueCity: show.venue?.city ?? "",
  venueMap: show.venue?.mapUrl ?? "",
  receptionAt: timeInput(show.receptionAt),
  receptionNote: show.receptionNote,
  works: show.works.map((work) => ({ _id: work._id, title: work.title, thumb: thumbOf(work.images[0]) })),
});

export const bodyOf = (draft: ShowDraft) => {
  const inPerson = draft.format === "in-person";
  return {
    title: draft.title,
    subtitle: draft.subtitle,
    statement: draft.statement,
    opensAt: draft.opensAt,
    closesAt: draft.closesAt || null,
    format: draft.format,
    venue: inPerson ? { name: draft.venueName, address: draft.venueAddress, city: draft.venueCity, mapUrl: draft.venueMap.trim() || null } : null,
    receptionAt: inPerson && draft.receptionAt ? new Date(draft.receptionAt).toISOString() : null,
    receptionNote: inPerson ? draft.receptionNote : "",
    workIds: draft.works.map((work) => work._id),
  };
};

function WorkPicker({ works, onChange }: { works: PickedWork[]; onChange: (works: PickedWork[]) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PickedWork[]>([]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    let active = true;
    const timer = setTimeout(() => {
      apiFetch<Page<Listing>>(`/listings?search=${encodeURIComponent(q)}&limit=8&includeSold=true`)
        .then((page) => active && setResults(page.items.map((item) => ({ _id: item._id, title: item.title, thumb: thumbOf(item.images[0]) }))))
        .catch(() => active && setResults([]));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const move = (index: number, step: number) => {
    const next = [...works];
    const [item] = next.splice(index, 1);
    next.splice(index + step, 0, item);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <Label>Works in the show ({works.length})</Label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection by title or artist" className="pl-9" />
      </div>
      {query.trim().length >= 2 && results.length > 0 && (
        <ul className="flex max-h-56 flex-col overflow-y-auto rounded-xl border">
          {results.map((work) => {
            const added = works.some((item) => item._id === work._id);
            return (
              <li key={work._id} className="flex items-center gap-3 border-b px-3 py-2 last:border-0">
                <span className="relative size-10 shrink-0 bg-mat">
                  <Image src={work.thumb} alt="" fill sizes="40px" className="object-contain" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm">{work.title}</span>
                <Button type="button" size="sm" variant={added ? "ghost" : "outline"} className="rounded-full" disabled={added || works.length >= 40} onClick={() => onChange([...works, work])}>
                  {added ? "Added" : "Add"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {works.length === 0 ? (
        <p className="rounded-xl bg-soft p-4 text-sm text-muted-foreground">Search above and add at least 2 works. The first one becomes the cover.</p>
      ) : (
        <ol className="flex flex-col rounded-xl border">
          {works.map((work, index) => (
            <li key={work._id} className="flex items-center gap-3 border-b px-3 py-2 last:border-0">
              <span className="w-6 text-right text-xs tabular-nums text-muted-foreground">{index + 1}</span>
              <span className="relative size-10 shrink-0 bg-mat">
                <Image src={work.thumb} alt="" fill sizes="40px" className="object-contain" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{work.title}</span>
              <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} className="rounded p-1 hover:bg-soft disabled:opacity-30">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" aria-label="Move down" disabled={index === works.length - 1} onClick={() => move(index, 1)} className="rounded p-1 hover:bg-soft disabled:opacity-30">
                <ArrowDown className="size-4" />
              </button>
              <button type="button" aria-label="Remove" onClick={() => onChange(works.filter((item) => item._id !== work._id))} className="rounded p-1 hover:bg-soft">
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

// Everything a show needs, shared by the Khayal team's editor and curators' proposals.
export default function ShowFields({ draft, onChange, extra }: { draft: ShowDraft; onChange: (draft: ShowDraft) => void; extra?: React.ReactNode }) {
  const set = <K extends keyof ShowDraft>(key: K, value: ShowDraft[K]) => onChange({ ...draft, [key]: value });
  const inPerson = draft.format === "in-person";
  return (
    <div className="flex flex-col gap-4">
      <div className={cn("grid gap-4", extra && "sm:grid-cols-2")}>
        <Field id="show-title" label="Title">
          <Input id="show-title" value={draft.title} onChange={(event) => set("title", event.target.value)} />
        </Field>
        {extra}
      </div>
      <Field id="show-subtitle" label="Subtitle">
        <Input id="show-subtitle" value={draft.subtitle} onChange={(event) => set("subtitle", event.target.value)} placeholder="One line about the show" />
      </Field>
      <Field id="show-statement" label="Statement">
        <Textarea id="show-statement" rows={5} value={draft.statement} onChange={(event) => set("statement", event.target.value)} placeholder="What brings these works together, in a few calm paragraphs." />
      </Field>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium">Where can people see it?</legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Where can people see it?">
          {(
            [
              ["online", Monitor, "Online", "Walked through here on Khayal"],
              ["in-person", MapPin, "In person", "Hung at a venue, and online too"],
            ] as const
          ).map(([value, Icon, title, text]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={draft.format === value}
              onClick={() => set("format", value)}
              className={cn("flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left", draft.format === value ? "border-primary bg-primary/5" : "hover:border-foreground/30")}
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted-foreground">{text}</span>
              </span>
            </button>
          ))}
        </div>
        {inPerson && (
          <div className="grid gap-4 rounded-xl bg-soft/60 p-4 sm:grid-cols-2">
            <Field id="venue-name" label="Venue">
              <Input id="venue-name" value={draft.venueName} onChange={(event) => set("venueName", event.target.value)} placeholder="Gallery or studio name" />
            </Field>
            <Field id="venue-city" label="City">
              <Input id="venue-city" value={draft.venueCity} onChange={(event) => set("venueCity", event.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field id="venue-address" label="Address">
                <Input id="venue-address" value={draft.venueAddress} onChange={(event) => set("venueAddress", event.target.value)} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="venue-map" label="Map link (optional)">
                <Input id="venue-map" type="url" value={draft.venueMap} onChange={(event) => set("venueMap", event.target.value)} placeholder="https://" />
              </Field>
            </div>
            <Field id="reception-at" label="Opening reception (optional)">
              <Input id="reception-at" type="datetime-local" value={draft.receptionAt} onChange={(event) => set("receptionAt", event.target.value)} />
            </Field>
            <Field id="reception-note" label="Reception note">
              <Input id="reception-note" value={draft.receptionNote} onChange={(event) => set("receptionNote", event.target.value)} placeholder="Tea, a short talk, music" />
            </Field>
          </div>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="show-opens" label="Opens">
          <Input id="show-opens" type="date" value={draft.opensAt} onChange={(event) => set("opensAt", event.target.value)} />
        </Field>
        <Field id="show-closes" label="Closes (optional)">
          <Input id="show-closes" type="date" value={draft.closesAt} onChange={(event) => set("closesAt", event.target.value)} />
        </Field>
      </div>
      <WorkPicker works={draft.works} onChange={(works) => set("works", works)} />
    </div>
  );
}
