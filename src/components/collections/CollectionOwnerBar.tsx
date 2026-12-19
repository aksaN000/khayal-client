"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import type { Collection } from "@/lib/collections";
import { sendJson } from "@/lib/use-api";

// Rename, describe, share or remove your own collection.
export default function CollectionOwnerBar({ collection }: { collection: Pick<Collection, "_id" | "name" | "note" | "public"> }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: collection.name, note: collection.note, public: collection.public });
  const [busy, setBusy] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      // only what changed, so a small edit never touches the rest
      const next = { name: form.name.trim(), note: form.note.trim(), public: form.public };
      const changed = Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== collection[key as keyof typeof next]));
      if (Object.keys(changed).length === 0) {
        setOpen(false);
        return;
      }
      await sendJson(`/collections/${collection._id}`, "PATCH", changed);
      toast.success(form.public ? "Saved. It shows on your profile." : "Saved. Only you can see it.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Remove "${collection.name}"? The works stay in your saved works.`)) return;
    try {
      await sendJson(`/collections/${collection._id}`, "DELETE");
      toast.success("Removed");
      router.push("/dashboard/user/saved");
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold hover:bg-soft">
        <Pencil className="size-4" aria-hidden /> Edit
      </button>
      <button type="button" onClick={remove} className="flex h-11 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground hover:text-destructive">
        <Trash2 className="size-4" aria-hidden /> Remove
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit the collection</DialogTitle>
            <DialogDescription>A name, a line about it, and whether it shows on your profile.</DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Name
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={60} className="h-11 rounded-md border bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              A line about it (optional)
              <textarea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} maxLength={280} rows={3} className="rounded-md border bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm">
              <span>
                <span className="block font-medium">Show on my profile</span>
                <span className="text-muted-foreground">Anyone with the link can see it too.</span>
              </span>
              <Switch checked={form.public} onCheckedChange={(value) => setForm((f) => ({ ...f, public: value }))} />
            </label>
            <button type="submit" disabled={busy} className="h-11 rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-60">
              Save
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// A small control over each work in your own collection.
export function RemoveFromCollection({ collectionId, work }: { collectionId: string; work: { _id: string; title: string } }) {
  const router = useRouter();
  const remove = async () => {
    try {
      await sendJson(`/collections/${collectionId}/works/${work._id}`, "DELETE");
      toast.success(`Took out "${work.title}"`);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };
  return (
    <button type="button" onClick={remove} className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full border bg-card/90 text-muted-foreground shadow-sm hover:text-foreground" aria-label={`Take "${work.title}" out of this collection`}>
      <X className="size-4" />
    </button>
  );
}
