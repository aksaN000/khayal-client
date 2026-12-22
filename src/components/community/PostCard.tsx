"use client";

import { BadgeCheck, Columns2, Frame, Maximize2, Eye, Link2, MessageCircle, MoreHorizontal, Pencil, Pin, PinOff, Share2, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import ArtworkInspector, { type Tab as InspectorTab } from "@/components/art/inspector/ArtworkInspector";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ago, authorLabel, type FeedWork, kindLabel, type Post, profileHref } from "@/lib/community";
import { afterArtist, taka, availabilityLabel, typeLabel } from "@/lib/listing";
import { canIn, useMyStudios } from "@/lib/studio";
import { sendJson } from "@/lib/use-api";
import { cn, initials } from "@/lib/utils";
import AppreciateButton from "./AppreciateButton";
import Comments from "./Comments";
import EditPostDialog from "./EditPostDialog";
import PostViewer from "./PostViewer";
import FollowButton from "./FollowButton";
import ReportDialog from "./ReportDialog";
import { useLoginGate } from "./useLoginGate";

function Face({ name, image, size = 44 }: { name: string; image: string | null; size?: number }) {
  return (
    <span className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft font-semibold" style={{ width: size, height: size, fontSize: Math.max(8, Math.min(14, Math.round(size * 0.3))) }}>
      {image ? <Image src={image} alt="" fill sizes={`${size}px`} className="object-cover" /> : initials(name)}
    </span>
  );
}

export async function shareLink(path: string, title: string) {
  const url = `${window.location.origin}${path}`;
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, url });
      return;
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
    }
  }
  return copyLink(path);
}

async function copyLink(path: string) {
  try {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    toast.success("Link copied");
  } catch {
    toast.error("Copying is not available here");
  }
}

function Images({ post, onOpen, eager }: { post: Post; onOpen: (index: number) => void; eager?: boolean }) {
  const images = post.images;
  if (images.length === 1) {
    const image = images[0];
    const ratio = image.width && image.height ? image.width / image.height : 4 / 3;
    return (
      <button type="button" onClick={() => onOpen(0)} className="flex cursor-zoom-in justify-center bg-mat p-6 sm:p-10" aria-label="Open the photo">
        <span className="relative block w-full" style={{ aspectRatio: `${ratio}`, maxWidth: `calc(460px * ${ratio})` }}>
          <Image src={image.url} alt={image.alt ?? post.caption.slice(0, 80)} fill priority={eager} sizes="(min-width: 768px) 640px, 80vw" className="object-contain drop-shadow-[0_18px_30px_rgb(0_0_0/0.25)]" />
        </span>
      </button>
    );
  }
  const steps = post.kind === "process" || post.kind === "sketch";
  return (
    <div className={cn("grid gap-2.5", images.length === 2 || images.length === 4 ? "grid-cols-2" : "grid-cols-3")}>
      {images.map((image, index) => (
        <figure key={image.url + index} className="m-0 flex flex-col gap-1.5">
          <button type="button" onClick={() => onOpen(index)} className="relative block aspect-[4/3] cursor-zoom-in bg-mat" aria-label={`Open photo ${index + 1}`}>
            <Image src={image.thumb ?? image.url} alt={image.alt ?? image.label ?? ""} fill sizes="(min-width: 768px) 220px, 30vw" className="object-contain p-2" />
            {steps && <span className="absolute left-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-background/90 text-xs font-semibold">{index + 1}</span>}
          </button>
          {image.label && <figcaption className="text-xs text-muted-foreground">{image.label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

// eager: the first post on the page, whose picture should load straight away
// onProfile: shown on the author's own page, which already has a big Follow button, so posts skip the inline one
export default function PostCard({ post: initial, onDeleted, onPinned, expanded = false, eager = false, onProfile = false }: { post: Post; onDeleted?: () => void; onPinned?: () => void; expanded?: boolean; eager?: boolean; onProfile?: boolean }) {
  const { userId } = useLoginGate();
  const [post, setPost] = useState(initial);
  const [viewer, setViewer] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showComments, setShowComments] = useState(expanded);
  const [count, setCount] = useState(post.commentCount);
  const studio = useMyStudios(Boolean(userId))?.find((item) => item._id === post.authorId && canIn(item, "posts"));
  const actAs = studio?._id ?? null;
  const mine = userId === post.authorId || Boolean(studio);
  const author = post.author;

  const togglePin = async () => {
    try {
      await sendJson(`/posts/${post._id}/pin`, "PATCH", { pinned: !post.pinned }, actAs);
      setPost({ ...post, pinned: !post.pinned });
      onPinned?.();
      toast.success(post.pinned ? "Unpinned" : "Pinned to the top of your profile");
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const remove = async () => {
    try {
      await sendJson(`/posts/${post._id}`, "DELETE", undefined, actAs);
      toast.success("The post was deleted");
      onDeleted?.();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <article className="flex flex-col gap-4 border-b pb-9">
      <div className="flex items-center gap-3">
        <Link href={profileHref(author)} tabIndex={-1} aria-hidden>
          <Face name={author.businessName ?? author.name} image={author.image} />
        </Link>
        <div className="min-w-0 flex-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 text-[15px] font-semibold text-foreground">
            <Link href={profileHref(author)} className="truncate hover:underline underline-offset-4">
              {author.businessName ?? author.name}
            </Link>
            {author.isArtist && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label={author.type === "studio" ? "Verified studio" : "Verified artist"} />}
            {!mine && !onProfile && post.followingAuthor === false && (
              <>
                <span className="text-muted-foreground" aria-hidden>
                  ·
                </span>
                <FollowButton userId={post.authorId} following={false} variant="text" name={post.author.businessName ?? post.author.name} />
              </>
            )}
          </span>
          <Link href={profileHref(author)} className="-my-0.5 block truncate py-0.5">
            {authorLabel(author)}
            {author.city ? ` · ${author.city}` : ""} · {ago(post.createdAt)}
            {post.editedAt ? " · edited" : ""}
          </Link>
        </div>
        {post.pinned && onPinned && (
          <span className="flex items-center gap-1 rounded-full bg-soft px-2.5 py-1 text-xs">
            <Pin className="size-3" aria-hidden /> Pinned
          </span>
        )}
        {kindLabel(post) && <span className="hidden max-w-40 truncate text-xs uppercase tracking-widest text-muted-foreground sm:inline">{kindLabel(post)}</span>}
        {/* only the author has more to do here; everyone else shares with the Share button below */}
        {mine && (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex size-9 items-center justify-center rounded-full hover:bg-soft" aria-label="More">
            <MoreHorizontal className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => copyLink(`/posts/${post._id}`)}>
              <Link2 className="size-4" aria-hidden /> Copy link
            </DropdownMenuItem>
            {mine && (
              <DropdownMenuItem onClick={() => setEditing(true)}>
                <Pencil className="size-4" aria-hidden /> Edit caption and topics
              </DropdownMenuItem>
            )}
            {mine && (
              <DropdownMenuItem onClick={togglePin}>
                {post.pinned ? <PinOff className="size-4" aria-hidden /> : <Pin className="size-4" aria-hidden />} {post.pinned ? "Unpin from profile" : "Pin to profile"}
              </DropdownMenuItem>
            )}
            {mine && (
              <DropdownMenuItem onClick={() => setDeleting(true)} className="text-destructive">
                <Trash2 className="size-4" aria-hidden /> Delete post
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        )}
      </div>

      {post.isHidden && <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">Hidden by Khayal{post.hiddenReason ? `: ${post.hiddenReason}` : ""}. Only you can see it.</p>}

      {post.images.length === 0 ? (
        <Link href={`/posts/${post._id}`} className="block border-l-2 border-primary/40 bg-mat px-6 py-7">
          <p className="whitespace-pre-line font-display text-[26px] leading-snug">{post.caption}</p>
        </Link>
      ) : (
        <>
          <p className="whitespace-pre-line font-display text-[21px] leading-relaxed">{post.caption}</p>
          <Images post={post} onOpen={setViewer} eager={eager} />
          {post.images.length > 1 && (
            <button type="button" onClick={() => setViewer(0)} className="-mt-1 flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
              <Columns2 className="size-4" aria-hidden /> View {post.images.length} photos{post.kind === "process" ? " and compare stages" : ""}
            </button>
          )}
        </>
      )}

      {post.linkedListing && post.linkedListingId && (
        <Link href={`/listings/${post.linkedListingId}`} className="flex items-center justify-between gap-4 border-y py-3.5 text-sm text-muted-foreground hover:bg-soft/40">
          <span className="flex min-w-0 items-center gap-3">
            {post.linkedListing.image && (
              <span className="relative size-12 shrink-0 bg-mat">
                <Image src={post.linkedListing.image} alt="" fill sizes="48px" className="object-contain p-1" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-display text-lg italic text-foreground">{post.linkedListing.title}</span>
              {post.linkedListing.status === "sold" ? "All collected" : author.type === "studio" ? "Available from this studio" : "Available from this artist"}
            </span>
          </span>
          <span className="shrink-0 font-semibold text-foreground">{post.linkedListing.status === "sold" ? "See the work →" : `${taka(post.linkedListing.price)} →`}</span>
        </Link>
      )}

      <div className="touch-hits flex items-center gap-4 sm:gap-6">
        <AppreciateButton targetType="post" targetId={post._id} count={post.appreciationCount} appreciated={Boolean(post.appreciated)} />
        <button type="button" onClick={() => setShowComments(!showComments)} aria-expanded={showComments} aria-label={count > 0 ? `${count} comments` : "Comment"} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <MessageCircle className="size-5" aria-hidden /> {count > 0 ? count : "Comment"}
        </button>
        <button type="button" onClick={() => shareLink(`/posts/${post._id}`, `${author.businessName ?? author.name} on Khayal`)} aria-label="Share" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <Share2 className="size-5" aria-hidden /> <span className="hidden sm:inline">Share</span>
        </button>
        <span className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground" title="Views by other people">
          <Eye className="size-4" aria-hidden /> {post.views ?? 0}
          <span className="hidden sm:inline">view{post.views === 1 ? "" : "s"}</span>
        </span>
        {!mine && <ReportDialog targetType="post" targetId={post._id} ownerId={post.authorId} />}
      </div>

      {!showComments && post.topComment && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <b className="text-foreground">{post.topComment.author}</b> {post.topComment.text.slice(0, 160)}{" "}
          <button type="button" onClick={() => setShowComments(true)} className="text-foreground underline-offset-4 hover:underline">
            {count > 1 ? `See all ${count} comments` : "Reply"}
          </button>
        </p>
      )}
      {showComments && <Comments targetType="post" targetId={post._id} onCount={setCount} ownerId={post.authorId} />}
      {viewer !== null && post.images.length > 0 && <PostViewer post={post} open index={viewer} onIndexChange={setViewer} onOpenChange={(open) => !open && setViewer(null)} />}
      {mine && (
        <AlertDialog open={deleting} onOpenChange={setDeleting}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this post?</AlertDialogTitle>
              <AlertDialogDescription>Its photos, appreciations and comments go with it. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={remove}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      {mine && editing && <EditPostDialog post={post} actAs={actAs} open onOpenChange={setEditing} onSaved={(updated) => setPost({ ...post, ...updated })} />}
    </article>
  );
}

export function WorkFeedCard({ work }: { work: FeedWork }) {
  const studio = work.seller.businessName ?? work.seller.name;
  const [inspect, setInspect] = useState<InspectorTab | null>(null);
  const [photo, setPhoto] = useState(0);
  return (
    <article className="flex flex-col gap-4 border-b pb-9">
      <div className="flex items-center gap-3">
        <Link href={`/artists/${work.seller.id}`} tabIndex={-1} aria-hidden>
          <Face name={studio} image={work.seller.image} />
        </Link>
        <Link href={`/artists/${work.seller.id}`} className="min-w-0 flex-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 text-[15px] font-semibold text-foreground">
            {studio} <BadgeCheck className="size-4 text-primary" aria-label={work.seller.businessName ? "Verified studio" : "Verified artist"} />
          </span>
          Added a new work · {ago(work.at)}
        </Link>
        <span className="hidden text-xs uppercase tracking-widest text-muted-foreground sm:inline">New work</span>
      </div>
      <button type="button" onClick={() => setInspect("detail")} className="relative flex cursor-zoom-in justify-center bg-mat p-6 sm:p-10" aria-label={`Look closer at ${work.title}`}>
          <span
            className="relative block w-full"
            style={{ aspectRatio: work.width && work.height ? `${work.width} / ${work.height}` : "4 / 3", maxWidth: `calc(460px * ${work.width && work.height ? work.width / work.height : 4 / 3})` }}
          >
            <Image src={work.image} alt={work.title} fill sizes="(min-width: 768px) 640px, 80vw" className="object-contain drop-shadow-[0_18px_30px_rgb(0_0_0/0.25)]" />
          </span>
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs shadow-sm">
            <Maximize2 className="size-3.5" aria-hidden /> Look closer
          </span>
      </button>
      <Link href={`/listings/${work._id}`} className="group flex flex-col gap-4">
        <span className="flex items-center justify-between gap-4 border-y py-3.5 text-sm text-muted-foreground">
          <span className="min-w-0">
            <span className="block truncate font-display text-xl italic text-foreground group-hover:text-primary">{work.title}</span>
            {work.after ? `${afterArtist(work.after)} · ` : ""}
            {typeLabel(work)} · {work.size}
          </span>
          <span className="shrink-0 font-semibold text-foreground">{work.status === "sold" ? availabilityLabel(work) : `${taka(work.price)} →`}</span>
        </span>
      </Link>
      <div className="flex flex-wrap items-center gap-6">
        <AppreciateButton targetType="listing" targetId={work._id} count={work.appreciationCount} appreciated={work.appreciated} />
        <button type="button" onClick={() => setInspect("wall")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <Frame className="size-5" aria-hidden /> On a wall
        </button>
        <Link href={`/listings/${work._id}#comments`} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <MessageCircle className="size-5" aria-hidden /> {work.commentCount > 0 ? work.commentCount : "Comment"}
        </Link>
      </div>
      {inspect && (
        <ArtworkInspector
          open
          onOpenChange={(open) => !open && setInspect(null)}
          images={work.images}
          index={photo}
          onIndexChange={setPhoto}
          tab={inspect}
          onTabChange={setInspect}
          work={{ title: work.title, artist: work.after ?? studio, widthCm: work.widthCm, heightCm: work.heightCm, framed: work.framed, medium: work.medium }}
        />
      )}
    </article>
  );
}

export { Face };
