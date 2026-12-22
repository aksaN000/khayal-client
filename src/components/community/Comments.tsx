"use client";

import { BadgeCheck, CornerDownRight, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ago, type Comment } from "@/lib/community";
import RoleNote from "@/components/layout/RoleNote";
import { useVoice } from "@/lib/identity";
import { canIn, useMyStudios } from "@/lib/studio";
import { sendJson, viewerFetch } from "@/lib/use-api";
import { cn, initials } from "@/lib/utils";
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
import ReportDialog from "./ReportDialog";
import { useLoginGate } from "./useLoginGate";

function Composer({ placeholder, onSend, autoFocus, onCancel }: { placeholder: string; onSend: (text: string) => Promise<boolean>; autoFocus?: boolean; onCancel?: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    if (await onSend(text.trim())) setText("");
    setBusy(false);
  };
  return (
    <div className="flex items-end gap-2">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value.slice(0, 1000))}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            send();
          }
          if (event.key === "Escape") onCancel?.();
        }}
        autoFocus={autoFocus}
        rows={1}
        placeholder={placeholder}
        aria-label={placeholder}
        className="block max-h-32 min-h-11 flex-1 resize-none rounded-[22px] [field-sizing:content] border border-foreground/35 bg-background px-4 py-2.5 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {onCancel && (
        <button type="button" onClick={onCancel} className="h-11 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </button>
      )}
      <button type="button" onClick={send} disabled={!text.trim() || busy} className="h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-40">
        {busy ? "Sending..." : "Send"}
      </button>
    </div>
  );
}

function Avatar({ name, image }: { name: string; image: string | null }) {
  return (
    <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft text-xs font-semibold">
      {image ? <Image src={image} alt="" fill sizes="36px" className="object-cover" /> : initials(name)}
    </span>
  );
}

function Row({
  comment,
  nested,
  canDelete,
  canReport,
  onReply,
  onRemove,
  ownerLabel,
}: {
  comment: Comment;
  nested?: boolean;
  ownerLabel?: string | null;
  canDelete: boolean;
  canReport: boolean;
  onReply: () => void;
  onRemove: () => void;
}) {
  const href = comment.author.asStudio ? `/artists/${comment.authorId}` : `/people/${comment.authorId}`;
  return (
    <li className={cn("flex gap-3", nested && "ml-12")}>
      <Link href={href} className="shrink-0" aria-label={comment.author.name}>
        <Avatar name={comment.author.name} image={comment.author.image} />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <Link href={href} className="font-semibold hover:underline underline-offset-4">
            {comment.author.name}
          </Link>
          {comment.author.isArtist && <BadgeCheck className="ml-1 inline size-3.5 text-primary" aria-label={comment.author.asStudio ? "Verified studio" : "Verified artist"} />}
          {ownerLabel && <span className="ml-2 rounded-full bg-primary/8 px-2 py-0.5 text-xs font-semibold text-primary">{ownerLabel}</span>}
          <span className="ml-2 text-xs text-muted-foreground">{ago(comment.createdAt)}</span>
          {/* only the team sees hidden comments, so they are marked */}
          {comment.isHidden && <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">Hidden</span>}
        </p>
        <p className="mt-0.5 whitespace-pre-line text-[15px] leading-relaxed">{comment.text}</p>
        <div className="touch-hits mt-1 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          {!nested && (
            <button type="button" onClick={onReply} className="flex items-center gap-1 hover:text-foreground">
              <CornerDownRight className="size-3.5" aria-hidden /> Reply
            </button>
          )}
          {canDelete && (
            <button type="button" onClick={onRemove} className="flex items-center gap-1 hover:text-destructive">
              <Trash2 className="size-3.5" aria-hidden /> Delete
            </button>
          )}
          {canReport && <ReportDialog targetType="comment" targetId={comment._id} ownerId={comment.authorId} className="text-xs" />}
        </div>
      </div>
    </li>
  );
}

export default function Comments({
  targetType,
  targetId,
  onCount,
  ownerId,
  ownerLabel = "Author",
  placeholder = "Add a kind comment",
}: {
  targetType: "post" | "listing";
  targetId: string;
  onCount?: (count: number) => void;
  ownerId?: string;
  ownerLabel?: string;
  placeholder?: string;
}) {
  const { requireLogin, userId, session } = useLoginGate();
  const [items, setItems] = useState<Comment[] | null>(null);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const myStudios = useMyStudios(Boolean(userId));
  // the studio you are using Khayal as, or else the studio whose post or work this is
  const studio = useVoice("posts") ?? myStudios?.find((item) => item._id === ownerId && canIn(item, "posts"));
  const speaksFor = (authorId: string) => Boolean(myStudios?.some((item) => item._id === authorId && canIn(item, "posts")));
  const mine = (authorId: string) => authorId === userId || speaksFor(authorId);
  const [asStudio, setAsStudio] = useState(true);
  const voice = studio && asStudio ? studio._id : "";

  const signedIn = Boolean(session);
  // the post author's comment setting, known before anyone writes
  const [rule, setRule] = useState<{ canComment: boolean; reason: string | null } | null>(null);
  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    viewerFetch<{ canComment: boolean; reason: string | null }>(`/comments/rule?targetType=${targetType}&targetId=${targetId}`, true)
      .then((value) => active && setRule(value))
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [signedIn, targetType, targetId]);
  const load = useCallback(() => {
    viewerFetch<Comment[]>(`/comments?targetType=${targetType}&targetId=${targetId}`, signedIn)
      .then((rows) => {
        setItems(rows);
        onCount?.(rows.length);
      })
      .catch(() => setItems([]));
  }, [targetType, targetId, onCount, signedIn]);

  useEffect(() => {
    load();
  }, [load]);

  const send = async (text: string, parentId: string | null) => {
    if (!requireLogin()) return false;
    try {
      const added = await sendJson<Comment>("/comments", "POST", { targetType, targetId, text, ...(parentId ? { parentId } : {}) }, voice);
      // show it at once, then refresh quietly in case anything around it changed
      setItems((rows) => (rows && added?._id ? [...rows, added] : rows));
      setReplyTo(null);
      load();
      return true;
    } catch (error) {
      toast.error((error as Error).message);
      return false;
    }
  };

  const [deleting, setDeleting] = useState<Comment | null>(null);
  const remove = async (comment: Comment) => {
    try {
      await sendJson(`/comments/${comment._id}`, "DELETE", undefined, speaksFor(comment.authorId) ? comment.authorId : "");
      toast.success("Comment deleted");
      load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const top = (items ?? []).filter((comment) => !comment.parentId);
  const replies = (id: string) => (items ?? []).filter((comment) => comment.parentId === id);

  return (
    <section className="flex flex-col gap-5" aria-label="Comments">
      {!studio && <RoleNote permission="posts" className="-mb-2 rounded-lg" />}
      {studio && (
        <div className="-mb-2 flex items-center gap-2 text-xs text-muted-foreground" role="group" aria-label="Comment as">
          <span>Comment as</span>
          {[
            { on: true, label: studio.name },
            { on: false, label: "You" },
          ].map((choice) => (
            <button
              key={choice.label}
              type="button"
              aria-pressed={asStudio === choice.on}
              onClick={() => setAsStudio(choice.on)}
              className={cn("rounded-full border px-2.5 py-1 transition-colors", asStudio === choice.on ? "border-primary bg-primary/10 text-primary" : "hover:text-foreground")}
            >
              {choice.label}
            </button>
          ))}
        </div>
      )}
      {rule && !rule.canComment ? <p className="rounded-lg bg-soft px-4 py-3 text-sm text-muted-foreground">{rule.reason}</p> : <Composer placeholder={placeholder} onSend={(text) => send(text, null)} />}
      {items === null ? (
        <div className="h-16 animate-pulse rounded-lg bg-soft" />
      ) : top.length === 0 ? (
        <p className="text-sm text-muted-foreground">No comments yet. Say something kind to start the conversation.</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {top.map((comment) => (
            <li key={comment._id} className="flex flex-col gap-4">
              <ul>
                <Row
                  comment={comment}
                  ownerLabel={ownerId && comment.authorId === ownerId ? ownerLabel : null}
                  canDelete={mine(comment.authorId) || isAdmin}
                  canReport={Boolean(userId)}
                  onReply={() => requireLogin() && setReplyTo(replyTo === comment._id ? null : comment._id)}
                  onRemove={() => setDeleting(comment)}
                />
              </ul>
              {replies(comment._id).length > 0 && (
                <ul className="flex flex-col gap-4">
                  {replies(comment._id).map((reply) => (
                    <Row
                      key={reply._id}
                      comment={reply}
                      nested
                      ownerLabel={ownerId && reply.authorId === ownerId ? ownerLabel : null}
                      canDelete={mine(reply.authorId) || isAdmin}
                      canReport={Boolean(userId)}
                      onReply={() => undefined}
                      onRemove={() => setDeleting(reply)}
                    />
                  ))}
                </ul>
              )}
              {replyTo === comment._id && (
                <div className="ml-12">
                  <Composer placeholder={`Reply to ${comment.author.name}`} autoFocus onSend={(text) => send(text, comment._id)} onCancel={() => setReplyTo(null)} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this comment?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting && !deleting.parentId && replies(deleting._id).length > 0
                ? `Its ${replies(deleting._id).length === 1 ? "reply is" : `${replies(deleting._id).length} replies are`} deleted with it. This cannot be undone.`
                : "This cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleting) remove(deleting);
                setDeleting(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
