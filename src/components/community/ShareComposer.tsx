"use client";

import { Brush, Eye, ImagePlus, PenLine, Sparkles, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ArtworkImagesField from "@/components/forms/ArtworkImagesField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BUILT_IN_KINDS, kindName, POST_KIND_LABEL, type Post, type PostKind } from "@/lib/community";
import type { Listing, ListingImage, Page } from "@/lib/listing";
import RoleNote from "@/components/layout/RoleNote";
import { useVoice } from "@/lib/identity";
import { canIn, useMyStudios } from "@/lib/studio";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import PostCard from "./PostCard";
import { useKindSuggestions } from "./useKindSuggestions";
import { useLoginGate } from "./useLoginGate";
import { apiFetch } from "@/lib/api";

const DRAFT_KEY = "khayal-post-draft";
type Draft = { kind: PostKind; customKind?: string; images: ListingImage[]; labels: string[]; alts: string[]; caption: string; linked: string };

function readDraft(): Draft | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
    return saved && (saved.caption || saved.images?.length) ? saved : null;
  } catch {
    return null;
  }
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isArtist: boolean;
  verified: boolean;
  canPost: boolean;
  onPosted: (post: Post) => void;
};

export default function ShareComposer({ open, onOpenChange, isArtist, verified, canPost, onPosted }: Props) {
  const { session } = useLoginGate();
  const postable = (useMyStudios(Boolean(session)) ?? []).filter((studio) => canIn(studio, "posts"));
  const [initial] = useState(readDraft);
  const [restoredNote, setRestoredNote] = useState(Boolean(initial));
  const [alts, setAlts] = useState<string[]>(initial?.alts ?? []);
  const [preview, setPreview] = useState(false);
  const [describing, setDescribing] = useState<number | null>(null);
  const [images, setImages] = useState<ListingImage[]>(initial?.images ?? []);
  const [labels, setLabels] = useState<string[]>(initial?.labels ?? []);
  const [caption, setCaption] = useState(initial?.caption ?? "");
  const [linked, setLinked] = useState(initial?.linked ?? "");
  const [kind, setKind] = useState<PostKind>(initial?.kind ?? "post");
  const [customKind, setCustomKind] = useState(initial?.customKind ?? "");
  const kindSuggestions = useKindSuggestions(customKind, kind === "other");
  const cleanKind = customKind.trim().replace(/\s+/g, " ").toLowerCase();
  const [works, setWorks] = useState<Listing[]>([]);
  const [busy, setBusy] = useState(false);
  const following = useVoice("posts");
  const [picked, setPostAs] = useState<string | null>(null);
  // new posts start as whoever you are using Khayal as; you can still change it here
  const postAs = picked ?? following?._id ?? "self";
  const studio = postable.find((item) => item._id === postAs) ?? null;
  const asStudio = Boolean(studio);

  useEffect(() => {
    if (!open || (!isArtist && !studio) || !canPost) return;
    let active = true;
    // a studio's works on public view need no works right to link a post to, so any role that posts can pick them
    (studio ? apiFetch<Page<Listing>>(`/listings?seller=${studio._id}&limit=48`) : authedFetch<Page<Listing>>("/listings/mine?status=approved&limit=48"))
      .then((page) => active && setWorks(page.items))
      .catch(() => active && setWorks([]));
    return () => {
      active = false;
    };
  }, [open, isArtist, canPost, studio]);

  useEffect(() => {
    const draft: Draft = { kind, customKind, images, labels, alts, caption, linked };
    if (caption || images.length) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT_KEY);
  }, [kind, customKind, images, labels, alts, caption, linked]);

  const describe = async (index: number) => {
    setDescribing(index);
    try {
      const result = await sendJson<{ altText: string }>("/rubai/alt", "POST", { imageUrl: images[index].url, language: "en" });
      setAlts((current) => Object.assign([...current], { [index]: result.altText }));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setDescribing(null);
    }
  };

  const reset = () => {
    setImages([]);
    setLabels([]);
    setCaption("");
    setLinked("");
    setKind("post");
    setCustomKind("");
    setAlts([]);
    setPreview(false);
    setRestoredNote(false);
    localStorage.removeItem(DRAFT_KEY);
  };

  const submit = async () => {
    setBusy(true);
    try {
      const post = await sendJson<Post>("/posts", "POST", {
        kind,
        ...(kind === "other" ? { customKind: cleanKind } : {}),
        caption: caption.trim(),
        images: images.map((image, i) => ({
          url: image.url,
          thumb: image.thumb,
          width: image.width,
          height: image.height,
          ...(labels[i]?.trim() ? { label: labels[i].trim() } : {}),
          ...(alts[i]?.trim() ? { alt: alts[i].trim().slice(0, 200) } : {}),
        })),
        postAs: asStudio ? "studio" : "self",
        ...(linked ? { linkedListingId: linked } : {}),
      }, studio?._id);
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

  const valid = (images.length > 0 ? caption.trim().length >= 2 : caption.trim().length >= 10) && (kind !== "other" || cleanKind.length >= 2);

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="max-h-[92vh] grid-cols-1 overflow-y-auto sm:max-w-xl">
        {!canPost ? (
          <>
            <DialogHeader>
              <DialogTitle>Sharing is for people who make art</DialogTitle>
              <DialogDescription>
                The feed is where artists and studios show their work, sketches and process. As an explorer you can follow, appreciate, comment and save anything you like.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 rounded-xl bg-soft p-4 text-sm">
              <Brush className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <p>
                Do you paint, draw, print or make anything by hand? Switch on <b>I make art</b> in your profile and you can share here as an artist straight away. No approval needed.
              </p>
            </div>
            <DialogFooter>
              <Button variant="ghost" className="rounded-full" onClick={() => onOpenChange(false)}>
                Not now
              </Button>
              <Button asChild className="rounded-full">
                <Link href="/dashboard/user/profile">Open my profile</Link>
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Share with Khayal</DialogTitle>
              <DialogDescription>A thought, work in progress, a sketch, a finished piece or an exhibition you visited. Sharing needs no approval and nothing is for sale.</DialogDescription>
            </DialogHeader>
            <RoleNote permission="posts" className="rounded-lg" />
            {postable.length > 0 && session && (
              <div className="grid min-w-0 grid-cols-2 gap-2" role="radiogroup" aria-label="Post as">
                {[
                  ["self", session.user.name, "Yourself", Brush] as const,
                  ...postable.map((item) => [item._id, item.name, "Studio", Store] as const),
                ].map(([value, name, hint, Icon]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={postAs === value}
                    onClick={() => {
                      setPostAs(value);
                      setLinked("");
                    }}
                    className={cn("flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left", postAs === value ? "border-primary bg-primary/5" : "hover:border-foreground/30")}
                  >
                    <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{name}</span>
                      <span className="block text-xs text-muted-foreground">Post as {hint.toLowerCase()}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            {restoredNote && (
              <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-soft px-4 py-2.5 text-sm">
                Your unfinished post was kept for you.
                <button type="button" onClick={reset} className="text-xs font-semibold text-primary hover:underline">
                  Start fresh
                </button>
              </p>
            )}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">What kind of post is it? Optional.</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What are you sharing?">
                  {([...BUILT_IN_KINDS, "other"] as PostKind[]).map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={kind === value}
                      onClick={() => setKind(kind === value ? "post" : value)}
                      className={cn("rounded-full border px-3.5 py-1.5 text-sm", kind === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
                    >
                      {POST_KIND_LABEL[value]}
                    </button>
                  ))}
                </div>
                {kind === "other" && (
                  <div className="flex flex-col gap-2 rounded-xl border p-3">
                    <Label htmlFor="custom-kind">Name it</Label>
                    <Input
                      id="custom-kind"
                      value={customKind}
                      onChange={(event) => setCustomKind(event.target.value.slice(0, 24))}
                      placeholder="Studio tour, material test, a commission..."
                      aria-invalid={customKind.length > 0 && cleanKind.length < 2}
                    />
                    {kindSuggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{cleanKind ? "Used before:" : "Popular:"}</span>
                        {kindSuggestions
                          .filter((item) => item.label !== cleanKind)
                          .slice(0, 6)
                          .map((item) => (
                            <button key={item.label} type="button" onClick={() => setCustomKind(item.label)} className="rounded-full border px-2.5 py-0.5 hover:border-foreground/40 hover:text-foreground">
                              {kindName(item.label)}
                            </button>
                          ))}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">Up to 24 characters. Using a name others already use helps people find your post.</p>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label>Photos (optional)</Label>
                <ArtworkImagesField value={images} onChange={(next) => setImages(next.slice(0, 6))} max={6} hint="Up to 6 photos of your own work, sketches or process. The first one leads the post." />
              </div>
              {images.length > 0 && (
                <div className="flex flex-col gap-3">
                  {images.map((image, i) => (
                    <div key={image.url} className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[56px_1fr]">
                      <span className="relative hidden size-14 overflow-hidden bg-mat sm:block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image.thumb ?? image.url} alt="" className="size-full object-contain" />
                      </span>
                      <div className="flex flex-col gap-2">
                        {images.length > 1 && (
                          <Input
                            value={labels[i] ?? ""}
                            onChange={(event) => setLabels((current) => Object.assign([...current], { [i]: event.target.value.slice(0, 60) }))}
                            placeholder={`Step label, like "Day ${i + 1} · first wash"`}
                            aria-label={`Label for photo ${i + 1}`}
                          />
                        )}
                        <div className="flex gap-2">
                          <Input
                            value={alts[i] ?? ""}
                            onChange={(event) => setAlts((current) => Object.assign([...current], { [i]: event.target.value.slice(0, 200) }))}
                            placeholder="Describe the photo for people using screen readers"
                            aria-label={`Alt text for photo ${i + 1}`}
                          />
                          <button
                            type="button"
                            onClick={() => describe(i)}
                            disabled={describing !== null}
                            className="flex shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs hover:bg-soft disabled:opacity-50"
                            title="Rubai looks at the photo and drafts a description"
                          >
                            <Sparkles className={cn("size-3.5 text-primary", describing === i && "animate-pulse")} aria-hidden />
                            {describing === i ? "Looking..." : "Describe"}
                          </button>
                        </div>
                      </div>
                    </div>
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
                  <select id="linked" value={linked} onChange={(event) => setLinked(event.target.value)} className="h-11 rounded-full border border-foreground/35 bg-background px-4 text-base outline-none md:text-sm focus-visible:ring-2 focus-visible:ring-ring">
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
            {preview && valid && session && (
              <div className="rounded-2xl border bg-background p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview</p>
                <PostCard
                  key={JSON.stringify([caption, images.length, kind, labels, postAs])}
                  post={{
                    _id: "preview",
                    authorId: session.user.id,
                    author: { id: studio?._id ?? session.user.id, name: studio?.name ?? session.user.name, image: studio ? studio.image : (session.user.image ?? null), businessName: studio?.name ?? null, isArtist: verified || asStudio, type: asStudio ? "studio" : "artist", city: null },
                    kind,
                    customKind: kind === "other" ? cleanKind : null,
                    caption: caption.trim(),
                    images: images.map((image, i) => ({ ...image, label: labels[i], alt: alts[i] })),
                    linkedListingId: null,
                    linkedListing: null,
                    appreciationCount: 0,
                    commentCount: 0,
                    isHidden: false,
                    hiddenReason: null,
                    createdAt: new Date().toISOString(),
                  }}
                />
              </div>
            )}
            <DialogFooter>
              <Button variant="ghost" className="rounded-full" onClick={() => setPreview(!preview)} disabled={!valid}>
                {preview ? <PenLine className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />} {preview ? "Hide preview" : "Preview"}
              </Button>
              <Button variant="ghost" className="rounded-full" onClick={() => onOpenChange(false)} disabled={busy}>
                Close
              </Button>
              <Button className="rounded-full" onClick={submit} disabled={!valid || busy}>
                <ImagePlus className="size-4" aria-hidden /> {busy ? "Sharing..." : "Share"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
