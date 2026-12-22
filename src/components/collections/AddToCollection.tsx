"use client";

import { Check, FolderPlus, Loader2, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useLoginGate } from "@/components/community/useLoginGate";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CollectionCard } from "@/lib/collections";
import { recordSaved } from "@/lib/live-state";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

// Gathers a work into one of your collections, or a new one, from the work's page.
export default function AddToCollection({ listingId, title, className }: { listingId: string; title: string; className?: string }) {
  const { requireLogin } = useLoginGate();
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<CollectionCard[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [name, setName] = useState("");

  // while the dialog is open the rows keep their places (a new collection goes on top), so nothing jumps under the pointer
  const load = () =>
    authedFetch<CollectionCard[]>(`/collections/mine?work=${listingId}`)
      .then((fresh) =>
        setList((before) => {
          if (!before) return fresh;
          const place = new Map(before.map((item, index) => [item._id, index]));
          return [...fresh].sort((a, b) => (place.get(a._id) ?? -1) - (place.get(b._id) ?? -1));
        }),
      )
      .catch((error: Error) => toast.error(error.message));

  const show = () => {
    if (!requireLogin()) return;
    setOpen(true);
    setList(null);
    load();
  };

  const toggle = async (collection: CollectionCard) => {
    setBusy(collection._id);
    try {
      await sendJson(`/collections/${collection._id}/works/${listingId}`, collection.hasWork ? "DELETE" : "PUT");
      if (!collection.hasWork) recordSaved(listingId, true);
      toast.success(collection.hasWork ? `Taken out of “${collection.name}”` : `Added to “${collection.name}”`);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return toast.error("Give the collection a name");
    setBusy("new");
    try {
      const made = await sendJson<CollectionCard>("/collections", "POST", { name: name.trim() });
      await sendJson(`/collections/${made._id}/works/${listingId}`, "PUT");
      recordSaved(listingId, true);
      toast.success(`Added to “${made.name}”`);
      setName("");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        className={cn("flex h-12 items-center gap-2 rounded-full border px-5 font-semibold transition-colors hover:bg-soft", className)}
        aria-label="Add to a collection"
        title="Add to a collection"
      >
        <FolderPlus className="size-4" aria-hidden />
        <span className="hidden sm:inline">Add to a collection</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add to a collection</DialogTitle>
            <DialogDescription>Gather &ldquo;{title}&rdquo; with other works you love. Collections are private unless you share them on your profile.</DialogDescription>
          </DialogHeader>
          {!list ? (
            <Loader2 className="mx-auto my-6 size-5 animate-spin text-muted-foreground" aria-label="Loading your collections" />
          ) : (
            <ul className="-mx-2 flex max-h-72 flex-col overflow-y-auto">
              {list.map((collection) => (
                <li key={collection._id}>
                  <button
                    type="button"
                    onClick={() => toggle(collection)}
                    disabled={busy !== null}
                    aria-pressed={Boolean(collection.hasWork)}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-soft disabled:opacity-60"
                  >
                    <span className="relative size-11 shrink-0 overflow-hidden bg-mat">
                      {collection.covers[0] && <Image src={collection.covers[0]} alt="" fill sizes="44px" className="object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 truncate font-medium">
                        {collection.name}
                        {!collection.public && <Lock className="size-3 shrink-0 text-muted-foreground" aria-label="Private" />}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {collection.count} {collection.count === 1 ? "work" : "works"}
                      </span>
                    </span>
                    <span
                      className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border", collection.hasWork && "border-primary bg-primary text-primary-foreground")}
                      aria-hidden
                    >
                      {busy === collection._id ? <Loader2 className="size-3.5 animate-spin" /> : collection.hasWork && <Check className="size-3.5" />}
                    </span>
                  </button>
                </li>
              ))}
              {list.length === 0 && <li className="px-2 py-3 text-sm text-muted-foreground">No collections yet. Name your first one below.</li>}
            </ul>
          )}
          <form onSubmit={create} className="flex gap-2 border-t pt-4">
            <label className="sr-only" htmlFor="new-collection">
              New collection
            </label>
            <input
              id="new-collection"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              placeholder="A new collection, e.g. For the hallway"
              className="h-11 min-w-0 flex-1 rounded-full border border-foreground/35 bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button type="submit" disabled={busy !== null} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {busy === "new" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FolderPlus className="size-4" aria-hidden />} Create
            </button>
          </form>
          <Link href="/dashboard/user/saved" className="text-sm font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setOpen(false)}>
            See all your collections
          </Link>
        </DialogContent>
      </Dialog>
    </>
  );
}
