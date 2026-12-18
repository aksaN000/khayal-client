"use client";

import { ArrowDown, ArrowUp, ExternalLink, GalleryHorizontalEnd, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { type Listing, type Page, thumbOf } from "@/lib/listing";
import { type Show, type ShowSummary, showDates } from "@/lib/show";
import { authedFetch, sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";

type PickedWork = { _id: string; title: string; thumb: string };
type Draft = { title: string; subtitle: string; curator: string; statement: string; opensAt: string; closesAt: string; published: boolean; works: PickedWork[] };

const toInput = (value: string | null | undefined) => (value ? new Date(value).toISOString().slice(0, 10) : "");
const EMPTY: Draft = { title: "", subtitle: "", curator: "Khayal", statement: "", opensAt: toInput(new Date().toISOString()), closesAt: "", published: false, works: [] };
const STATE_TONE = { "on-view": "success", upcoming: "info", past: "muted" } as const;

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

function ShowDialog({ show, open, onClose, onSaved }: { show: ShowSummary | null; open: boolean; onClose: () => void; onSaved: () => void }) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    if (!open || !show) return;
    let active = true;
    authedFetch<Show>(`/shows/${show.slug}`)
      .then(
        (full) =>
          active &&
          setDraft({
            title: full.title,
            subtitle: full.subtitle,
            curator: full.curator,
            statement: full.statement,
            opensAt: toInput(full.opensAt),
            closesAt: toInput(full.closesAt),
            published: full.published,
            works: full.works.map((work) => ({ _id: work._id, title: work.title, thumb: thumbOf(work.images[0]) })),
          }),
      )
      .catch((error) => toast.error((error as Error).message));
    return () => {
      active = false;
    };
  }, [open, show]);

  const save = async () => {
    setBusy(true);
    try {
      const body = {
        title: draft.title,
        subtitle: draft.subtitle,
        curator: draft.curator,
        statement: draft.statement,
        opensAt: draft.opensAt,
        closesAt: draft.closesAt || null,
        published: draft.published,
        workIds: draft.works.map((work) => work._id),
      };
      if (show) await sendJson(`/shows/${show._id}`, "PATCH", body);
      else await sendJson("/shows", "POST", body);
      toast.success(show ? "The show was saved" : draft.published ? "The show is published" : "The show is saved as a draft");
      onSaved();
      onClose();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="max-h-[92vh] grid-cols-1 overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{show ? `Edit ${show.title}` : "New show"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="show-title">Title</Label>
              <Input id="show-title" value={draft.title} onChange={(event) => set("title", event.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="show-curator">Curated by</Label>
              <Input id="show-curator" value={draft.curator} onChange={(event) => set("curator", event.target.value)} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="show-subtitle">Subtitle</Label>
            <Input id="show-subtitle" value={draft.subtitle} onChange={(event) => set("subtitle", event.target.value)} placeholder="One line about the show" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="show-statement">Statement</Label>
            <Textarea id="show-statement" rows={5} value={draft.statement} onChange={(event) => set("statement", event.target.value)} placeholder="What brings these works together, in a few calm paragraphs." />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="show-opens">Opens</Label>
              <Input id="show-opens" type="date" value={draft.opensAt} onChange={(event) => set("opensAt", event.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="show-closes">Closes (optional)</Label>
              <Input id="show-closes" type="date" value={draft.closesAt} onChange={(event) => set("closesAt", event.target.value)} />
            </div>
            <label className="flex items-center gap-3 self-end pb-2 text-sm">
              <Switch checked={draft.published} onCheckedChange={(value) => set("published", value)} /> Published
            </label>
          </div>
          <WorkPicker works={draft.works} onChange={(works) => set("works", works)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" className="rounded-full" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="button" className="rounded-full" onClick={save} disabled={busy}>
              {busy ? "Saving..." : "Save show"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminShows() {
  const { data, error, reload } = useApiData<{ items: ShowSummary[] }>("/shows?all=true");
  const [editing, setEditing] = useState<ShowSummary | null>(null);
  const [open, setOpen] = useState(false);

  const remove = async (show: ShowSummary) => {
    if (!window.confirm(`Delete "${show.title}"? The works stay in the collection.`)) return;
    try {
      await sendJson(`/shows/${show._id}`, "DELETE");
      toast.success("The show was deleted");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const togglePublished = async (show: ShowSummary) => {
    try {
      await sendJson(`/shows/${show._id}`, "PATCH", { published: !show.published });
      toast.success(show.published ? "Moved back to drafts" : "The show is published");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Button
        className="w-fit rounded-full"
        onClick={() => {
          setEditing(null);
          setOpen(true);
        }}
      >
        <Plus className="size-4" aria-hidden /> New show
      </Button>
      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-48 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        <EmptyState icon={GalleryHorizontalEnd} title="No shows yet" text="Create the first show: pick a few works and write a short statement." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((show) => (
            <article key={show._id} className="flex flex-col overflow-hidden border bg-card">
              <div className="relative aspect-[16/9] bg-mat">{show.cover && <Image src={show.cover.thumb ?? show.cover.url} alt="" fill sizes="400px" className="object-cover" />}</div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone={show.published ? STATE_TONE[show.state] : "muted"}>{show.published ? showDates(show) : "Draft"}</StatusBadge>
                  <span className="text-xs text-muted-foreground">{show.count} works</span>
                </div>
                <h3 className="text-2xl leading-tight">{show.title}</h3>
                <p className="text-sm text-muted-foreground">Curated by {show.curator}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => {
                      setEditing(show);
                      setOpen(true);
                    }}
                  >
                    <Pencil className="size-3.5" aria-hidden /> Edit
                  </Button>
                  <Button size="sm" variant="ghost" className="rounded-full" onClick={() => togglePublished(show)}>
                    {show.published ? "Unpublish" : "Publish"}
                  </Button>
                  <Link href={`/shows/${show.slug}`} target="_blank" className="flex items-center gap-1 rounded-full px-2 text-sm text-muted-foreground hover:text-foreground">
                    <ExternalLink className="size-3.5" aria-hidden /> View
                  </Link>
                  <button type="button" onClick={() => remove(show)} aria-label={`Delete ${show.title}`} className="ml-auto rounded-full p-2 text-muted-foreground hover:bg-soft hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <ShowDialog key={open ? (editing?._id ?? "new") : "closed"} show={editing} open={open} onClose={() => setOpen(false)} onSaved={reload} />
    </div>
  );
}
