"use client";

import { CornerUpLeft, Flag, MoreHorizontal, Pencil, SmilePlus, Undo2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { type Message, type MessagePhoto, type MessageWork, REACTIONS } from "@/lib/messages";
import { cn } from "@/lib/utils";

function WorkCard({ work, mine }: { work: MessageWork; mine: boolean }) {
  return (
    <Link href={`/listings/${work._id}`} className={cn("mb-1.5 flex items-center gap-3 p-2 text-sm", mine ? "bg-black/15" : "bg-background")}>
      <span className="relative size-12 shrink-0 overflow-hidden bg-soft">{work.image && <Image src={work.image} alt="" fill sizes="48px" className="object-cover" />}</span>
      <span className="min-w-0">
        <span className="block text-xs">About this work</span>
        <span className="block truncate font-medium">{work.title}</span>
      </span>
    </Link>
  );
}

function Photos({ images }: { images: MessagePhoto[] }) {
  return (
    <div className={cn("mb-1.5 grid max-w-full gap-1", images.length > 1 ? "w-64 grid-cols-2 sm:w-72" : "w-56 sm:w-64")}>
      {images.map((photo, index) => (
        <a key={photo.url} href={photo.url} target="_blank" rel="noreferrer" className="relative block aspect-square min-w-24 overflow-hidden rounded-lg bg-background/40">
          <Image src={photo.thumb} alt={`Photo ${index + 1} of ${images.length}, opens full size in a new tab`} fill sizes="220px" className="object-cover" />
        </a>
      ))}
    </div>
  );
}

export type BubbleActions = { onReply: () => void; onReact: (emoji: string | null) => void; onEdit: () => void; onUnsend: () => void; onReport?: () => void };

// On touch screens the actions stay hidden until a message is tapped, and only one message shows them at a time.
let openBubble: string | null = null;
const bubbleListeners = new Set<() => void>();
const setOpenBubble = (key: string | null) => {
  openBubble = key;
  bubbleListeners.forEach((listener) => listener());
};
const subscribeBubble = (listener: () => void) => {
  bubbleListeners.add(listener);
  return () => bubbleListeners.delete(listener);
};
const isTouch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

// One message: quote, photos, work, text, reactions, and the small actions that appear on hover or tap.
export default function MessageBubble({
  message,
  state,
  signature,
  compact,
  actions,
  otherName = "Them",
}: {
  message: Pick<Message, "mine" | "text" | "work"> & Partial<Message>;
  state?: ReactNode;
  signature?: string | null;
  compact?: boolean;
  actions?: BubbleActions;
  otherName?: string;
}) {
  const { mine } = message;
  const reactions = message.reactions ?? [];
  const myReaction = reactions.find((r) => r.mine)?.emoji ?? null;
  const key = String(message._id ?? message.seq ?? "");
  const shown = useSyncExternalStore(subscribeBubble, () => openBubble === key, () => false);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shown) return;
    const close = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      if (rowRef.current?.contains(target) || target.closest("[data-radix-popper-content-wrapper]")) return;
      setOpenBubble(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [shown]);

  return (
    <div id={message.seq ? `m-${message.seq}` : undefined} className={cn("group flex flex-col", mine ? "items-end" : "items-start")}>
      <div ref={rowRef} className={cn("flex w-full min-w-0 items-center gap-1", mine && "flex-row-reverse")}>
        <div
          onClick={(event) => {
            if (!actions || message.unsent || !isTouch() || (event.target as HTMLElement).closest("a, button")) return;
            setOpenBubble(shown ? null : key);
          }}
          className={cn(
            // the bubble gives way to its actions, so a narrow chat window never scrolls sideways
            "min-w-0 max-w-[85%] rounded-2xl px-3.5 py-2 leading-relaxed",
            compact ? "text-sm" : "text-[15px] sm:max-w-[70%]",
            message.unsent ? "border border-dashed bg-transparent italic text-muted-foreground" : mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-soft",
          )}
        >
          {message.unsent ? (
            <p>Message unsent</p>
          ) : (
            <>
              {/* the side and colour of a bubble show who wrote it; a screen reader hears it instead */}
              <span className="sr-only">{mine ? "You wrote:" : `${otherName} wrote:`}</span>
              {message.replyTo && (
                <a
                  href={`#m-${message.replyTo.seq}`}
                  className={cn("mb-1.5 block border-l-2 px-2 py-1 text-xs", mine ? "border-primary-foreground/70 bg-black/15" : "border-primary/60 bg-background/60")}
                >
                  <span className="block font-semibold">{message.replyTo.mine ? "You" : otherName}</span>
                  <span className="line-clamp-2">{message.replyTo.text}</span>
                </a>
              )}
              {message.images && message.images.length > 0 && <Photos images={message.images} />}
              {message.work && <WorkCard work={message.work} mine={mine} />}
              {message.text && <p className="whitespace-pre-wrap break-words">{message.text}</p>}
            </>
          )}
        </div>
        {actions && !message.unsent && (
          <div className={cn("flex shrink-0 items-center transition-opacity pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-within:opacity-100", !shown && "pointer-coarse:hidden")}>
            <Popover>
              <PopoverTrigger className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground" aria-label="React">
                <SmilePlus className="size-4" />
              </PopoverTrigger>
              <PopoverContent side="top" className="flex w-auto gap-1 rounded-full p-1">
                {REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => actions.onReact(myReaction === emoji ? null : emoji)}
                    aria-pressed={myReaction === emoji}
                    className={cn("flex size-9 items-center justify-center rounded-full text-lg transition-transform hover:scale-110", myReaction === emoji && "bg-primary/15")}
                  >
                    {emoji}
                  </button>
                ))}
              </PopoverContent>
            </Popover>
            <button type="button" onClick={actions.onReply} className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground" aria-label="Reply">
              <CornerUpLeft className="size-4" />
            </button>
            {(message.canEdit || message.canUnsend || (actions.onReport && !mine && !message.unsent)) && (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground" aria-label="More">
                  <MoreHorizontal className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align={mine ? "end" : "start"}>
                  {message.canEdit && (
                    <DropdownMenuItem onSelect={actions.onEdit}>
                      <Pencil className="size-4" aria-hidden /> Edit
                    </DropdownMenuItem>
                  )}
                  {message.canUnsend && (
                    <DropdownMenuItem onSelect={actions.onUnsend} className="text-destructive">
                      <Undo2 className="size-4" aria-hidden /> Unsend for everyone
                    </DropdownMenuItem>
                  )}
                  {actions.onReport && !mine && !message.unsent && (
                    <DropdownMenuItem onSelect={actions.onReport}>
                      <Flag className="size-4" aria-hidden /> Report this message
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </div>
      {reactions.length > 0 && (
        <div className={cn("-mt-1 flex gap-1", mine ? "pr-2" : "pl-2")}>
          {reactions.map((r) => (
            <button
              key={r.emoji}
              type="button"
              disabled={!actions}
              onClick={() => actions?.onReact(r.mine ? null : r.emoji)}
              aria-label={`${r.emoji} ${r.count}${r.mine ? ", yours" : ""}`}
              className={cn("flex items-center gap-0.5 rounded-full border bg-card px-1.5 text-xs shadow-sm", r.mine && "border-primary/50 bg-primary/10")}
            >
              {r.emoji}
              {r.count > 1 && <span className="text-muted-foreground">{r.count}</span>}
            </button>
          ))}
        </div>
      )}
      {(message.createdAt || state || signature || message.edited) && (
        <span className="mt-0.5 px-1 text-[11px] text-muted-foreground">
          {signature && <span className="font-semibold">{signature} · </span>}
          {message.edited && !message.unsent && "Edited · "}
          {state}
        </span>
      )}
    </div>
  );
}
