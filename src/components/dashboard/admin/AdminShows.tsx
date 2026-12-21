"use client";

import { Check, CornerUpLeft, ExternalLink, GalleryHorizontalEnd, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/ui";
import ShowFields, { bodyOf, draftOf, EMPTY_SHOW, type ShowDraft } from "@/components/show/ShowForm";
import ShowTile from "@/components/show/ShowTile";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Show, ShowSummary } from "@/lib/show";
import { authedFetch, sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";

function ShowDialog({ show, open, onClose, onSaved }: { show: ShowSummary | null; open: boolean; onClose: () => void; onSaved: () => void }) {
  const [draft, setDraft] = useState<ShowDraft>(EMPTY_SHOW);
  const [curator, setCurator] = useState("Khayal");
  const [published, setPublished] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !show) return;
    let active = true;
    authedFetch<Show>(`/shows/${show.slug}`)
      .then((full) => {
        if (!active) return;
        setDraft(draftOf(full));
        setCurator(full.curator);
        setPublished(full.published);
      })
      .catch((error) => toast.error((error as Error).message));
    return () => {
      active = false;
    };
  }, [open, show]);

  const save = async () => {
    setBusy(true);
    try {
      // a curator's show keeps its curator's name; the team only names its own shows
      const body = { ...bodyOf(draft), ...(show?.curatorId ? {} : { curator }), published };
      if (show) await sendJson(`/shows/${show._id}`, "PATCH", body);
      else await sendJson("/shows", "POST", body);
      toast.success(show ? "The show was saved" : published ? "The show is published" : "The show is saved as a draft");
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
        <ShowFields
          draft={draft}
          onChange={setDraft}
          extra={
            <div className="flex flex-col gap-2">
              <Label htmlFor="show-curator">Curated by</Label>
              <Input id="show-curator" value={curator} disabled={Boolean(show?.curatorId)} onChange={(event) => setCurator(event.target.value)} />
            </div>
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={published} onCheckedChange={setPublished} /> Published
          </label>
          <div className="flex gap-2">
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

function SendBack({ show, onClose, onDone }: { show: ShowSummary | null; onClose: () => void; onDone: () => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!show) return;
    setBusy(true);
    try {
      await sendJson(`/shows/${show._id}`, "PATCH", { status: "rejected", reviewNote: note.trim() || null });
      toast.success(`${show.curator} has been told`);
      onDone();
      onClose();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={Boolean(show)} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send back {show?.title}</DialogTitle>
          <DialogDescription>{show?.curator} can change the show and send it again. Say what would make it ready.</DialogDescription>
        </DialogHeader>
        <Textarea rows={4} value={note} onChange={(event) => setNote(event.target.value.slice(0, 500))} placeholder="For example: add two or three more works, and a line about why they belong together." />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" className="rounded-full" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="button" className="rounded-full" onClick={send} disabled={busy}>
            {busy ? "Sending..." : "Send back"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminShows() {
  const { data, error, reload } = useApiData<{ items: ShowSummary[] }>("/shows?all=true");
  const [editing, setEditing] = useState<ShowSummary | null>(null);
  const [open, setOpen] = useState(false);
  const [returning, setReturning] = useState<ShowSummary | null>(null);
  // taking a show off the site or deleting it is checked first; publishing is not, since it only adds
  const [asking, setAsking] = useState<{ show: ShowSummary; kind: "unpublish" | "delete" } | null>(null);

  const change = async (show: ShowSummary, body: Record<string, unknown>, message: string) => {
    try {
      await sendJson(`/shows/${show._id}`, "PATCH", body);
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const remove = async (show: ShowSummary) => {
    try {
      await sendJson(`/shows/${show._id}`, "DELETE");
      toast.success("The show was deleted");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const items = data?.items ?? [];
  const waiting = items.filter((show) => show.status === "pending");
  // a curator's unsent draft is theirs until they send it
  const rest = items.filter((show) => show.status !== "pending" && !(show.curatorId && show.status === "draft"));
  const edit = (show: ShowSummary | null) => {
    setEditing(show);
    setOpen(true);
  };

  return (
    <div className="flex flex-col gap-8">
      <Button className="w-fit rounded-full" onClick={() => edit(null)}>
        <Plus className="size-4" aria-hidden /> New show
      </Button>
      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-48 animate-pulse bg-soft" />
      ) : items.length === 0 ? (
        <EmptyState icon={GalleryHorizontalEnd} title="No shows yet" text="Create the first show: pick a few works and write a short statement." />
      ) : (
        <>
          {waiting.length > 0 && (
            <section className="flex flex-col gap-3" aria-label="Waiting for review">
              <h2 className="font-sans text-base font-semibold">Waiting for review ({waiting.length})</h2>
              <p className="text-sm text-muted-foreground">Proposed by studios and verified artists. Open the preview, then publish it or send it back with a note.</p>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {waiting.map((show) => (
                  <ShowTile key={show._id} show={show}>
                    <Button size="sm" className="rounded-full" onClick={() => change(show, { status: "published" }, `"${show.title}" is published`)}>
                      <Check className="size-3.5" aria-hidden /> Publish
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-full" onClick={() => setReturning(show)}>
                      <CornerUpLeft className="size-3.5" aria-hidden /> Send back
                    </Button>
                    <Link href={`/shows/${show.slug}`} target="_blank" className="flex items-center gap-1 rounded-full px-2 text-sm text-muted-foreground hover:text-foreground">
                      <ExternalLink className="size-3.5" aria-hidden /> Preview
                    </Link>
                  </ShowTile>
                ))}
              </div>
            </section>
          )}
          <section className="flex flex-col gap-3" aria-label="All shows">
            {waiting.length > 0 && <h2 className="font-sans text-base font-semibold">All shows</h2>}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {rest.map((show) => (
                <ShowTile key={show._id} show={show}>
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => edit(show)}>
                    <Pencil className="size-3.5" aria-hidden /> Edit
                  </Button>
                  {show.status !== "rejected" && (
                    <Button size="sm" variant="ghost" className="rounded-full" onClick={() => (show.published ? setAsking({ show, kind: "unpublish" }) : change(show, { published: true }, "The show is published"))}>
                      {show.published ? "Unpublish" : "Publish"}
                    </Button>
                  )}
                  <Link href={`/shows/${show.slug}`} target="_blank" className="flex items-center gap-1 rounded-full px-2 text-sm text-muted-foreground hover:text-foreground">
                    <ExternalLink className="size-3.5" aria-hidden /> View
                  </Link>
                  <button type="button" onClick={() => setAsking({ show, kind: "delete" })} aria-label={`Delete ${show.title}`} className="ml-auto rounded-full p-2 text-muted-foreground hover:bg-soft hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </ShowTile>
              ))}
            </div>
          </section>
        </>
      )}
      <ShowDialog key={open ? (editing?._id ?? "new") : "closed"} show={editing} open={open} onClose={() => setOpen(false)} onSaved={reload} />
      <SendBack key={returning?._id ?? "none"} show={returning} onClose={() => setReturning(null)} onDone={reload} />
      <ConfirmDialog
        open={Boolean(asking)}
        title={asking?.kind === "delete" ? `Delete "${asking.show.title}"?` : `Take "${asking?.show.title}" off the site?`}
        description={
          asking?.kind === "delete"
            ? "The show and its statement are removed for good. The works stay in the collection."
            : "Visitors can no longer open it, and it goes back to drafts. You can publish it again at any time."
        }
        confirmLabel={asking?.kind === "delete" ? "Delete the show" : "Unpublish"}
        danger
        onClose={() => setAsking(null)}
        onConfirm={() => (asking?.kind === "delete" ? remove(asking.show) : asking && change(asking.show, { published: false }, "Moved back to drafts"))}
      />
    </div>
  );
}
