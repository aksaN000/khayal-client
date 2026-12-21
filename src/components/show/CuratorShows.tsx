"use client";

import { ExternalLink, GalleryHorizontalEnd, Pencil, Plus, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Show, ShowSummary } from "@/lib/show";
import { authedFetch, sendJson } from "@/lib/use-api";
import { useApiData } from "@/lib/use-api-data";
import ShowFields, { bodyOf, draftOf, EMPTY_SHOW, type ShowDraft } from "./ShowForm";
import ShowTile from "./ShowTile";

function ProposalDialog({ show, open, onClose, onSaved, curator }: { show: ShowSummary | null; open: boolean; onClose: () => void; onSaved: () => void; curator: string }) {
  const [draft, setDraft] = useState<ShowDraft>(EMPTY_SHOW);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !show) return;
    let active = true;
    authedFetch<Show>(`/shows/${show.slug}`)
      .then((full) => active && setDraft(draftOf(full)))
      .catch((error) => toast.error((error as Error).message));
    return () => {
      active = false;
    };
  }, [open, show]);

  const save = async (submit: boolean) => {
    setBusy(true);
    try {
      const body = { ...bodyOf(draft), submit };
      if (show) await sendJson(`/shows/mine/${show._id}`, "PATCH", body);
      else await sendJson("/shows/mine", "POST", body);
      toast.success(submit ? "Sent to the Khayal team. You will hear back in your notifications." : "Saved as a draft");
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
          <DialogTitle>{show ? `Edit ${show.title}` : "Propose a show"}</DialogTitle>
          <DialogDescription>Curated by {curator}. The Khayal team reads every show before it opens, usually within a few days.</DialogDescription>
        </DialogHeader>
        <ShowFields draft={draft} onChange={setDraft} />
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" className="rounded-full" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="button" variant="outline" className="rounded-full" onClick={() => save(false)} disabled={busy}>
            Save draft
          </Button>
          <Button type="button" className="rounded-full" onClick={() => save(true)} disabled={busy}>
            <Send className="size-4" aria-hidden /> {busy ? "Sending..." : "Send for review"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Shows a verified artist or a studio curates: drafts, proposals under review, and published shows.
export default function CuratorShows({ curator }: { curator: string }) {
  const { data, error, reload } = useApiData<ShowSummary[]>("/shows/mine");
  const [editing, setEditing] = useState<ShowSummary | null>(null);
  const [open, setOpen] = useState(false);

  const edit = (show: ShowSummary | null) => {
    setEditing(show);
    setOpen(true);
  };

  const run = async (action: Promise<unknown>, message: string) => {
    try {
      await action;
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (error) {
    return (
      <div className="flex max-w-xl flex-col gap-3 border bg-card p-6">
        <p className="text-lg">{error}</p>
        {/verified/i.test(error) && (
          <Link href="/dashboard/user/become-seller" className="w-fit rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
            Get verified
          </Link>
        )}
      </div>
    );
  }

  // nothing to offer until the server says whether this person may curate
  if (!data) return <div className="h-48 max-w-xl animate-pulse bg-soft" />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="max-w-2xl text-sm text-muted-foreground">
          Gather works from anywhere in the collection around one idea, write a short statement, and choose whether it hangs online or at a real venue as well. Your show opens once the Khayal team has read
          it.
        </p>
        <Button className="w-fit rounded-full" onClick={() => edit(null)}>
          <Plus className="size-4" aria-hidden /> Propose a show
        </Button>
      </div>
      {!data ? (
        <div className="h-48 animate-pulse bg-soft" />
      ) : data.length === 0 ? (
        <EmptyState icon={GalleryHorizontalEnd} title="No shows yet" text="Your first show can be small: three or four works that belong together, and a few lines about why." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((show) => (
            <ShowTile key={show._id} show={show}>
              {show.status === "published" ? (
                <Link href={`/shows/${show.slug}`} className="flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm hover:bg-soft">
                  <ExternalLink className="size-3.5" aria-hidden /> Open the show
                </Link>
              ) : (
                <>
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => edit(show)}>
                    <Pencil className="size-3.5" aria-hidden /> {show.status === "rejected" ? "Change and resend" : "Edit"}
                  </Button>
                  {show.status === "pending" ? (
                    <Button size="sm" variant="ghost" className="rounded-full" onClick={() => run(sendJson(`/shows/mine/${show._id}`, "PATCH", { submit: false }), "Taken back to your drafts")}>
                      Take back
                    </Button>
                  ) : (
                    show.status === "draft" && (
                      <Button size="sm" variant="ghost" className="rounded-full" onClick={() => run(sendJson(`/shows/mine/${show._id}`, "PATCH", { submit: true }), "Sent to the Khayal team")}>
                        <Send className="size-3.5" aria-hidden /> Send for review
                      </Button>
                    )
                  )}
                  <Link href={`/shows/${show.slug}`} target="_blank" className="flex items-center gap-1 rounded-full px-2 text-sm text-muted-foreground hover:text-foreground">
                    <ExternalLink className="size-3.5" aria-hidden /> Preview
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.confirm(`Delete "${show.title}"?`) && run(sendJson(`/shows/mine/${show._id}`, "DELETE"), "The show was deleted")}
                    aria-label={`Delete ${show.title}`}
                    className="ml-auto rounded-full p-2 text-muted-foreground hover:bg-soft hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </>
              )}
            </ShowTile>
          ))}
        </div>
      )}
      <ProposalDialog key={open ? (editing?._id ?? "new") : "closed"} show={editing} open={open} onClose={() => setOpen(false)} onSaved={reload} curator={curator} />
    </div>
  );
}
