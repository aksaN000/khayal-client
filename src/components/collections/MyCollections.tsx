"use client";

import { FolderPlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { CollectionCard } from "@/lib/collections";
import { sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import CollectionGrid from "./CollectionGrid";

// Your collections, above your saved works.
export default function MyCollections() {
  const { data, reload } = useApiData<CollectionCard[]>("/collections/mine");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return toast.error("Give the collection a name");
    setBusy(true);
    try {
      await sendJson("/collections", "POST", { name: name.trim() });
      toast.success("Made. Add works to it from any work's page.");
      setName("");
      reload();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl">Collections</h2>
          <p className="text-sm text-muted-foreground">Gather saved works into sets, for a room, a person or a mood. Share the ones you like on your profile.</p>
        </div>
        <form onSubmit={create} className="flex w-full gap-2 sm:w-auto">
          <label htmlFor="collection-name" className="sr-only">
            Name a new collection
          </label>
          <input
            id="collection-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            placeholder="Name a new collection"
            className="h-11 min-w-0 flex-1 rounded-full border border-foreground/35 bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-60"
          />
          <button type="submit" disabled={busy} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FolderPlus className="size-4" aria-hidden />} Create
          </button>
        </form>
      </div>
      {!data ? <div className="h-40 animate-pulse bg-soft" /> : data.length ? <CollectionGrid collections={data} /> : <p className="text-sm text-muted-foreground">No collections yet.</p>}
    </section>
  );
}
