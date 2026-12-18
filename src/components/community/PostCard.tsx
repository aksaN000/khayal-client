"use client";

import { BadgeCheck, Link2, MessageCircle, MoreHorizontal, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ago, type FeedWork, POST_KIND_LABEL, type Post, profileHref } from "@/lib/community";
import { taka } from "@/lib/listing";
import { sendJson } from "@/lib/use-api";
import { cn, initials } from "@/lib/utils";
import AppreciateButton from "./AppreciateButton";
import Comments from "./Comments";
import ReportDialog from "./ReportDialog";
import { useLoginGate } from "./useLoginGate";

function Face({ name, image, size = 44 }: { name: string; image: string | null; size?: number }) {
  return (
    <span className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft text-sm font-semibold" style={{ width: size, height: size }}>
      {image ? <Image src={image} alt="" fill sizes={`${size}px`} className="object-cover" /> : initials(name)}
    </span>
  );
}

async function copyLink(path: string) {
  try {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    toast.success("Link copied");
  } catch {
    toast.error("Copying is not available here");
  }
}

function Images({ post }: { post: Post }) {
  const images = post.images;
  if (images.length === 1) {
    const image = images[0];
    return (
      <Link href={`/posts/${post._id}`} className="flex justify-center bg-mat p-6 sm:p-10">
        <span
          className="relative block w-full"
          style={{ aspectRatio: image.width && image.height ? `${image.width} / ${image.height}` : "4 / 3", maxWidth: `calc(460px * ${image.width && image.height ? image.width / image.height : 4 / 3})` }}
        >
          <Image src={image.url} alt={image.alt ?? post.caption.slice(0, 80)} fill sizes="(min-width: 768px) 640px, 92vw" className="object-contain drop-shadow-[0_18px_30px_rgb(0_0_0/0.25)]" />
        </span>
      </Link>
    );
  }
  return (
    <div className={cn("grid gap-2.5", images.length === 2 || images.length === 4 ? "grid-cols-2" : "grid-cols-3")}>
      {images.map((image, index) => (
        <figure key={image.url + index} className="m-0 flex flex-col gap-1.5">
          <Link href={`/posts/${post._id}`} className="relative block aspect-[4/3] bg-mat">
            <Image src={image.thumb ?? image.url} alt={image.alt ?? image.label ?? ""} fill sizes="(min-width: 768px) 220px, 30vw" className="object-contain p-2" />
          </Link>
          {image.label && <figcaption className="text-xs text-muted-foreground">{image.label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

export default function PostCard({ post, onDeleted, expanded = false }: { post: Post; onDeleted?: () => void; expanded?: boolean }) {
  const { userId } = useLoginGate();
  const [showComments, setShowComments] = useState(expanded);
  const [count, setCount] = useState(post.commentCount);
  const mine = userId === post.authorId;
  const author = post.author;

  const remove = async () => {
    try {
      await sendJson(`/posts/${post._id}`, "DELETE");
      toast.success("The post was deleted");
      onDeleted?.();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <article className="flex flex-col gap-4 border-b pb-9">
      <div className="flex items-center gap-3">
        <Link href={profileHref(author)}>
          <Face name={author.businessName ?? author.name} image={author.image} />
        </Link>
        <Link href={profileHref(author)} className="min-w-0 flex-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 text-[15px] font-semibold text-foreground">
            <span className="truncate">{author.businessName ?? author.name}</span>
            {author.isArtist && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified artist" />}
          </span>
          <span className="block truncate">
            {author.isArtist ? "Verified artist" : "Member"}
            {author.city ? ` · ${author.city}` : ""} · {ago(post.createdAt)}
          </span>
        </Link>
        <span className="hidden text-xs uppercase tracking-widest text-muted-foreground sm:inline">{POST_KIND_LABEL[post.kind]}</span>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex size-9 items-center justify-center rounded-full hover:bg-soft" aria-label="More">
            <MoreHorizontal className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => copyLink(`/posts/${post._id}`)}>
              <Link2 className="size-4" aria-hidden /> Copy link
            </DropdownMenuItem>
            {mine && (
              <DropdownMenuItem onClick={remove} className="text-destructive">
                <Trash2 className="size-4" aria-hidden /> Delete post
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {post.isHidden && <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">Hidden by Khayal{post.hiddenReason ? `: ${post.hiddenReason}` : ""}. Only you can see it.</p>}

      {post.images.length === 0 ? (
        <Link href={`/posts/${post._id}`} className="block border-l-2 border-primary/40 bg-mat px-6 py-7">
          <p className="whitespace-pre-line font-display text-[26px] leading-snug">{post.caption}</p>
        </Link>
      ) : (
        <>
          <p className="whitespace-pre-line font-display text-[21px] leading-relaxed">{post.caption}</p>
          <Images post={post} />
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
              {post.linkedListing.status === "sold" ? "Collected" : "On offer from this studio"}
            </span>
          </span>
          <span className="shrink-0 font-semibold text-foreground">{post.linkedListing.status === "sold" ? "See the work →" : `${taka(post.linkedListing.price)} →`}</span>
        </Link>
      )}

      <div className="flex items-center gap-6">
        <AppreciateButton targetType="post" targetId={post._id} count={post.appreciationCount} appreciated={Boolean(post.appreciated)} />
        <button type="button" onClick={() => setShowComments(!showComments)} aria-expanded={showComments} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <MessageCircle className="size-5" aria-hidden /> {count > 0 ? count : "Comment"}
        </button>
        <button type="button" onClick={() => copyLink(`/posts/${post._id}`)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <Link2 className="size-5" aria-hidden /> Share
        </button>
        {!mine && <ReportDialog targetType="post" targetId={post._id} className="ml-auto" />}
      </div>

      {!showComments && post.topComment && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <b className="text-foreground">{post.topComment.author}</b> {post.topComment.text.slice(0, 160)}{" "}
          <button type="button" onClick={() => setShowComments(true)} className="text-foreground underline-offset-4 hover:underline">
            {count > 1 ? `View all ${count} comments` : "Reply"}
          </button>
        </p>
      )}
      {showComments && <Comments targetType="post" targetId={post._id} onCount={setCount} ownerId={post.authorId} />}
    </article>
  );
}

export function WorkFeedCard({ work }: { work: FeedWork }) {
  const studio = work.seller.businessName ?? work.seller.name;
  return (
    <article className="flex flex-col gap-4 border-b pb-9">
      <div className="flex items-center gap-3">
        <Link href={`/artists/${work.seller.id}`}>
          <Face name={studio} image={work.seller.image} />
        </Link>
        <Link href={`/artists/${work.seller.id}`} className="min-w-0 flex-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 text-[15px] font-semibold text-foreground">
            {studio} <BadgeCheck className="size-4 text-primary" aria-label="Verified artist" />
          </span>
          Added a new work · {ago(work.at)}
        </Link>
        <span className="hidden text-xs uppercase tracking-widest text-muted-foreground sm:inline">New work</span>
      </div>
      <Link href={`/listings/${work._id}`} className="group flex flex-col gap-4">
        <span className="flex justify-center bg-mat p-6 sm:p-10">
          <span
            className="relative block w-full"
            style={{ aspectRatio: work.width && work.height ? `${work.width} / ${work.height}` : "4 / 3", maxWidth: `calc(460px * ${work.width && work.height ? work.width / work.height : 4 / 3})` }}
          >
            <Image src={work.image} alt={work.title} fill sizes="(min-width: 768px) 640px, 92vw" className="object-contain drop-shadow-[0_18px_30px_rgb(0_0_0/0.25)]" />
          </span>
        </span>
        <span className="flex items-center justify-between gap-4 border-y py-3.5 text-sm text-muted-foreground">
          <span className="min-w-0">
            <span className="block truncate font-display text-xl italic text-foreground group-hover:text-primary">{work.title}</span>
            {work.after ? `After ${work.after} · ` : ""}
            {work.kind === "print" ? `Fine-art print ${work.edition ?? ""}` : "Original"} · {work.size}
          </span>
          <span className="shrink-0 font-semibold text-foreground">{work.status === "sold" ? "Collected" : `${taka(work.price)} →`}</span>
        </span>
      </Link>
      <div className="flex items-center gap-6">
        <AppreciateButton targetType="listing" targetId={work._id} count={work.appreciationCount} appreciated={work.appreciated} />
        <Link href={`/listings/${work._id}#comments`} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <MessageCircle className="size-5" aria-hidden /> {work.commentCount > 0 ? work.commentCount : "Comment"}
        </Link>
      </div>
    </article>
  );
}

export { Face };
