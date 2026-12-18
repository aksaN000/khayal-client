"use client";

import { ImagePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ArtworkImagesField from "@/components/forms/ArtworkImagesField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { POST_KIND_LABEL, type Post, type PostKind } from "@/lib/community";
import type { Listing, ListingImage, Page } from "@/lib/listing";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export default function ShareComposer({ open, onOpenChange, isArtist, onPosted }: { open: boolean; onOpenChange: (open: boolean) => void; isArtist: boolean; onPosted: (post: Post) => void }) {
  const [kind, setKind] = useState<PostKind>("thought");
  const [images, setImages] = useState<ListingImage[]>([]);
  const [labels, setLabels] = useState<string[]>([]);
  const [caption, setCaption] = useState("");
  const [linked, setLinked] = useState("");
  const [works, setWorks] = useState<Listing[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !isArtist) return;
    let active = true;
    authedFetch<Page<Listing>>("/listings/mine?status=approved&limit=48")
      .then((page) => active && setWorks(page.items))
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [open, isArtist]);

  const reset = () => {
    setImages([]);
    setLabels([]);
    setCaption("");
    setLinked("");
    setKind("thought");
  };

  const submit = async () => {
    setBusy(true);
    try {
      const post = await sendJson<Post>("/posts", "POST", {
        kind,
        caption: caption.trim(),
        images: images.map((image, i) => ({ url: image.url, thumb: image.thumb, width: image.width, height: image.height, ...(labels[i]?.trim() ? { label: labels[i].trim() } : {}) })),
        ...(linked ? { linkedListingId: linked } : {}),
      });
      toast.success("Shared with your followers");
      onPosted(post);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const valid = images.length > 0 ? caption.trim().length >= 2 : caption.trim().length >= 10;

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Share with Khayal</DialogTitle>
          <DialogDescription>A thought, work in progress, a sketch, a finished piece or an exhibition you visited. Sharing needs no approval and nothing is for sale.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What are you sharing?">
            {(Object.keys(POST_KIND_LABEL) as PostKind[]).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={kind === value}
                onClick={() => setKind(value)}
                className={cn("rounded-full border px-3.5 py-1.5 text-sm", kind === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
              >
                {POST_KIND_LABEL[value]}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <Label>Photos (optional)</Label>
            <ArtworkImagesField value={images} onChange={(next) => setImages(next.slice(0, 6))} max={6} hint="Up to 6 photos of your own work, sketches or process. The first one leads the post." />
          </div>
          {images.length > 1 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {images.map((image, i) => (
                <Input
                  key={image.url}
                  value={labels[i] ?? ""}
                  onChange={(event) => setLabels((current) => Object.assign([...current], { [i]: event.target.value.slice(0, 60) }))}
                  placeholder={`Label for photo ${i + 1}, like "Day ${i + 1} · first wash"`}
                  aria-label={`Label for photo ${i + 1}`}
                />
              ))}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="caption">Caption</Label>
            <Textarea id="caption" rows={4} value={caption} onChange={(event) => setCaption(event.target.value.slice(0, 1000))} placeholder="What you made, how, or what moved you today" />
            <p className="flex justify-between gap-3 text-xs text-muted-foreground">
              <span>{images.length === 0 ? "Sharing words only? Write at least 10 characters." : ""}</span>
              <span>{caption.length} / 1000</span>
            </p>
          </div>
          {isArtist && works.length > 0 && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="linked">Link one of your works (optional)</Label>
              <select id="linked" value={linked} onChange={(event) => setLinked(event.target.value)} className="h-11 rounded-xl border bg-background px-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">No linked work</option>
                {works.map((work) => (
                  <option key={work._id} value={work._id}>
                    {work.title}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">A process post can lead straight to the finished work.</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" className="rounded-full" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button className="rounded-full" onClick={submit} disabled={!valid || busy}>
            <ImagePlus className="size-4" aria-hidden /> {busy ? "Sharing..." : "Share"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
