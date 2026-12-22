"use client";

import { AlertCircle, Archive, ArrowLeft, BadgeCheck, BellOff, Brush, Loader2, MoreHorizontal, Pin } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ComponentType, Fragment, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import BlockButton from "@/components/community/BlockButton";
import { Face } from "@/components/community/PostCard";
import ReportDialog from "@/components/community/ReportDialog";
import { personLabel } from "@/lib/community";
import { type ConversationState, dayLabel, type Message, type MessagePerson, type MessagePhoto, type MessageWork, messagesPath, messageTime, newClientId, type Opening, personHref, pollDelay, type Thread } from "@/lib/messages";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { apiFetch } from "@/lib/api";
import { isLive, useLiveEvent } from "@/lib/realtime";
import type { Listing } from "@/lib/listing";
import { actAsInit, authedFetch, sendJson } from "@/lib/use-api";
import { inboxBase, studioIdFrom } from "@/lib/workspace";
import { cn } from "@/lib/utils";
import RoleNote from "@/components/layout/RoleNote";
import Composer, { type Outgoing } from "./Composer";
import MessageBubble from "./MessageBubble";
import OfferDialog from "./OfferDialog";
import { useSession } from "@/lib/auth-client";
import { canIn, useMyStudios } from "@/lib/studio";

type Pending = { clientId: string; text: string; work: MessageWork | null; images: MessagePhoto[]; replyTo: number | null; failed: boolean };
// onOffer: shown to artists with a shop and studio members who handle works, to offer a finished custom piece
type StateControl = ConversationState & { onChange: (change: Partial<ConversationState>) => void; onOffer?: () => void };
export type HeaderProps = { person: MessagePerson; blocked: boolean; onBlockChange: (blocked: boolean) => void; state?: StateControl };
const TYPING_SEND_MS = 3000;
const TYPING_SHOW_MS = 4500;
// In a small chat window the thread brings its own header and acts for whoever the window belongs to.
type WindowOptions = { actAs?: string; header?: ComponentType<HeaderProps>; compact?: boolean };

// Numbers are handed out before a message is saved, so a later one can appear first.
// Moving past a gap only once it is old means the missing message is fetched on the next look.
const GAP_MS = 15_000;
function contiguousSeq(from: number, incoming: Thread) {
  const now = new Date(incoming.now).getTime();
  let seq = from;
  for (const message of incoming.messages) {
    if (message.seq <= seq) continue;
    if (message.seq !== seq + 1 && now - new Date(message.createdAt).getTime() < GAP_MS) break;
    seq = message.seq;
  }
  return seq;
}

const mergeBySeq = (current: Message[], incoming: Message[]) => {
  const bySeq = new Map(current.map((m) => [m.seq, m]));
  for (const message of incoming) bySeq.set(message.seq, message);
  return [...bySeq.values()].sort((a, b) => a.seq - b.seq);
};

function StateMenu({ state }: { state: StateControl }) {
  const items: [keyof ConversationState, typeof Pin, string, string][] = [
    ["pinned", Pin, "Pin to the top", "Unpin"],
    ["muted", BellOff, "Mute", "Unmute"],
    ["archived", Archive, "Archive", "Move back to the inbox"],
  ];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="-m-2 flex size-9 items-center justify-center rounded-full p-2 text-muted-foreground hover:bg-soft hover:text-foreground sm:m-0" aria-label="Conversation options">
        <MoreHorizontal className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60">
        {state.onOffer && (
          <DropdownMenuItem onSelect={state.onOffer}>
            <Brush className="size-4" aria-hidden /> Offer the finished piece
          </DropdownMenuItem>
        )}
        {items.map(([key, Icon, on, off]) => (
          <DropdownMenuItem key={key} onSelect={() => state.onChange({ [key]: !state[key] })}>
            <Icon className="size-4" aria-hidden /> {state[key] ? off : on}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ThreadHeader({ person, blocked, onBlockChange, state }: HeaderProps) {
  const pathname = usePathname();
  return (
    <>
      <div className="flex items-center gap-3 border-b px-3 py-3 sm:px-5">
        <Link href={inboxBase(pathname)} className="flex size-9 items-center justify-center rounded-full hover:bg-soft md:hidden" aria-label="All conversations">
          <ArrowLeft className="size-5" />
        </Link>
        <Link href={personHref(person)} className="flex min-w-0 items-center gap-3">
          <Face name={person.name} image={person.image} size={40} />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 font-semibold">
              <span className="truncate">{person.name}</span>
              {person.isArtist && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified artist" />}
            </span>
            <span className="block truncate text-xs text-muted-foreground">{[personLabel(person), person.city].filter(Boolean).join(" · ")}</span>
          </span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-5 sm:gap-4">
          <ReportDialog targetType="user" targetId={person._id} ownerId={person._id} labelClassName="sr-only sm:not-sr-only" className="-m-2 p-2 sm:m-0 sm:p-0" />
          <BlockButton userId={person._id} name={person.name} blocked={blocked} onChange={onBlockChange} labelClassName="sr-only sm:not-sr-only" className="-m-2 p-2 sm:m-0 sm:p-0" />
          {state && <StateMenu state={state} />}
        </div>
      </div>
      <RoleNote permission="messages" />
    </>
  );
}

export default function ThreadView({
  conversationId,
  workId,
  onActivity,
  actAs,
  header: Header = ThreadHeader,
  compact,
}: { conversationId: string; workId: string | null; onActivity: () => void } & WindowOptions) {
  const as = actAsInit(actAs);
  const [thread, setThread] = useState<Thread | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [work, setWork] = useState<MessageWork | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [offering, setOffering] = useState(false);
  const { data: session } = useSession();
  const pathname = usePathname();
  // an explicit empty actAs means "as yourself", even inside a studio's pages
  const actingStudio = actAs !== undefined ? actAs || null : studioIdFrom(pathname);
  const sellingStudios = useMyStudios(Boolean(actingStudio));
  const canOffer = actingStudio
    ? canIn(sellingStudios?.find((studio) => studio._id === actingStudio), "works")
    : (session?.user as { role?: string; sellerStatus?: string } | undefined)?.role === "seller" && (session?.user as { sellerStatus?: string }).sellerStatus === "approved";
  const [editing, setEditing] = useState<Message | null>(null);
  const [reporting, setReporting] = useState<Message | null>(null);
  const [typing, setTyping] = useState<string | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTyped = useRef(0);
  const since = useRef<string | null>(null);
  const lastSeq = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const quiet = useRef(0);
  const checkNow = useRef<() => void>(() => undefined);

  const absorb = (incoming: Thread, replace = false) => {
    lastSeq.current = contiguousSeq(replace ? (incoming.messages[0]?.seq ?? 1) - 1 : lastSeq.current, incoming);
    since.current = incoming.now;
    // new messages and older ones that were edited, unsent or reacted to
    const fresh = [...(incoming.changed ?? []), ...incoming.messages];
    setThread((prev) => (prev && !replace ? { ...incoming, hasMore: prev.hasMore, messages: mergeBySeq(prev.messages, fresh) } : incoming));
    if (incoming.messages.some((m) => !m.mine)) onActivity();
  };

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // one request at a time; a nudge that arrives mid-request runs straight after it
    let busy = false;
    let again = false;
    const seen = () => (document.visibilityState === "visible" ? 1 : 0);
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => check(false), isLive() ? Math.max(20_000, pollDelay(quiet.current)) : pollDelay(quiet.current));
    };
    const check = async (urgent: boolean) => {
      if (busy) {
        again = true;
        return;
      }
      if (!urgent && document.visibilityState !== "visible") return schedule();
      busy = true;
      clearTimeout(timer);
      const data = await authedFetch<Thread>(`/messages/${conversationId}?after=${lastSeq.current}&seen=${seen()}${since.current ? `&since=${encodeURIComponent(since.current)}` : ""}`, as).catch(() => null);
      busy = false;
      if (!alive) return;
      if (data) {
        quiet.current = data.messages.length || data.changed?.length ? 0 : quiet.current + 1;
        absorb(data);
      }
      if (again) {
        again = false;
        return check(true);
      }
      schedule();
    };
    authedFetch<Thread>(`/messages/${conversationId}?seen=${seen()}`, as)
      .then((data) => {
        if (!alive) return;
        absorb(data, true);
        schedule();
      })
      .catch((err: Error) => alive && setError(err.message));
    checkNow.current = () => {
      quiet.current = 0;
      check(true);
    };
    // coming back to the tab reads what arrived meanwhile
    const wake = () => document.visibilityState === "visible" && checkNow.current();
    document.addEventListener("visibilitychange", wake);
    return () => {
      alive = false;
      clearTimeout(timer);
      checkNow.current = () => undefined;
      document.removeEventListener("visibilitychange", wake);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, actAs]);

  useLiveEvent((event) => {
    if (event.conversationId !== conversationId) return;
    if (event.kind === "typing") {
      setTyping(event.by ?? "Someone");
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setTyping(null), TYPING_SHOW_MS);
      return;
    }
    if (event.kind === "message") setTyping(null);
    checkNow.current();
  });

  const sayTyping = () => {
    if (Date.now() - lastTyped.current < TYPING_SEND_MS) return;
    lastTyped.current = Date.now();
    sendJson(`/messages/${conversationId}/typing`, "POST", undefined, actAs).catch(() => null);
  };

  const update = (message: Message) => setThread((prev) => (prev ? { ...prev, messages: mergeBySeq(prev.messages, [message]) } : prev));
  const act = (request: Promise<Message>) => request.then(update).catch((err: Error) => toast.error(err.message));
  const changeState = (change: Partial<ConversationState>) => {
    setThread((prev) => (prev ? { ...prev, ...change } : prev));
    sendJson(`/messages/${conversationId}/state`, "PATCH", change, actAs)
      .then(() => {
        onActivity();
        if (change.archived) toast.success("Archived. A new message brings it back.");
      })
      .catch((err: Error) => toast.error(err.message));
  };

  useEffect(() => {
    if (!workId) return;
    apiFetch<Listing>(`/listings/${workId}`)
      .then((listing) => setWork({ _id: listing._id, title: listing.title, image: listing.images[0]?.thumb ?? listing.images[0]?.url ?? "" }))
      .catch(() => null);
  }, [workId]);

  const count = (thread?.messages.length ?? 0) + pending.length;
  useEffect(() => {
    const box = scroller.current;
    if (box && stickToBottom.current) box.scrollTop = box.scrollHeight;
  }, [count]);

  // photos and work cards finish loading after a message appears; keep following them while at the bottom
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      if (stickToBottom.current) box.scrollTop = box.scrollHeight;
    });
    for (const child of box.children) observer.observe(child);
    return () => observer.disconnect();
  }, [count, thread?._id]);

  const deliver = async (item: Pending) => {
    try {
      const message = await sendJson<Message>(
        `/messages/${conversationId}`,
        "POST",
        { text: item.text, clientId: item.clientId, workId: item.work?._id, images: item.images, ...(item.replyTo ? { replyTo: item.replyTo } : {}) },
        actAs,
      );
      if (message.seq === lastSeq.current + 1) lastSeq.current = message.seq;
      quiet.current = 0;
      setThread((prev) => (prev ? { ...prev, messages: mergeBySeq(prev.messages, [message]) } : prev));
      setPending((list) => list.filter((p) => p.clientId !== item.clientId));
      onActivity();
    } catch (err) {
      setPending((list) => list.map((p) => (p.clientId === item.clientId ? { ...p, failed: true } : p)));
      toast.error((err as Error).message);
    }
  };

  const send = ({ text, work: attached, images }: Outgoing) => {
    if (editing) {
      act(sendJson<Message>(`/messages/${conversationId}/messages/${editing.seq}`, "PATCH", { text }, actAs));
      setEditing(null);
      return;
    }
    const item: Pending = { clientId: newClientId(), text, work: attached, images, replyTo: replyTo?.seq ?? null, failed: false };
    stickToBottom.current = true;
    setReplyTo(null);
    setPending((list) => [...list, item]);
    deliver(item);
  };

  const actionsFor = (message: Message) => ({
    onReply: () => {
      setEditing(null);
      setReplyTo(message);
    },
    onReact: (emoji: string | null) => act(sendJson<Message>(`/messages/${conversationId}/messages/${message.seq}/reaction`, "PUT", { emoji }, actAs)),
    onEdit: () => {
      setReplyTo(null);
      setEditing(message);
    },
    onUnsend: () => {
      if (window.confirm("Unsend this message for everyone?")) act(sendJson<Message>(`/messages/${conversationId}/messages/${message.seq}`, "DELETE", undefined, actAs));
    },
    onReport: () => setReporting(message),
  });
  const preview = (message: Message) => message.text || (message.images.length ? "Photo" : (message.work?.title ?? ""));

  const loadOlder = async () => {
    const box = scroller.current;
    const first = thread?.messages[0]?.seq;
    if (!box || !first || loadingOlder) return;
    setLoadingOlder(true);
    const before = box.scrollHeight;
    try {
      const older = await authedFetch<Thread>(`/messages/${conversationId}?before=${first}`, as);
      setThread((prev) => (prev ? { ...prev, hasMore: older.hasMore, messages: mergeBySeq(older.messages, prev.messages) } : prev));
      requestAnimationFrame(() => {
        box.scrollTop += box.scrollHeight - before;
      });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoadingOlder(false);
    }
  };

  if (error) return <p className="m-auto max-w-sm p-6 text-center text-sm text-muted-foreground">{error}</p>;
  if (!thread) return <Loader2 className="m-auto size-6 animate-spin text-muted-foreground" aria-label="Loading conversation" />;

  const lastMine = [...thread.messages].reverse().find((m) => m.mine);
  const headerProps: HeaderProps = {
    person: thread.person,
    state: { pinned: thread.pinned, muted: thread.muted, archived: thread.archived, onChange: changeState, onOffer: canOffer && thread.canReply ? () => setOffering(true) : undefined },
    blocked: thread.blockedByYou,
    onBlockChange: () =>
      authedFetch<Thread>(`/messages/${conversationId}?seen=0`, as)
        .then((data) => absorb(data, true))
        .catch(() => null),
  };

  return (
    <>
      <Header {...headerProps} />
      <div
        ref={scroller}
        onScroll={(event) => {
          const box = event.currentTarget;
          stickToBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
        }}
        className={cn("flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden px-3 py-4 [scrollbar-width:thin]", !compact && "sm:px-6")}
        aria-live="polite"
      >
        {thread.hasMore && (
          <button type="button" onClick={loadOlder} disabled={loadingOlder} className="mx-auto mb-2 rounded-full border px-4 py-1.5 text-xs hover:bg-soft disabled:opacity-60">
            {loadingOlder ? "Loading..." : "Earlier messages"}
          </button>
        )}
        {thread.messages.map((message, index) => {
          const previous = thread.messages[index - 1];
          const newDay = !previous || dayLabel(previous.createdAt) !== dayLabel(message.createdAt);
          const seen = message === lastMine && thread.theirReadSeq >= message.seq;
          return (
            <Fragment key={message._id}>
              {newDay && <p className="my-2 text-center text-xs text-muted-foreground">{dayLabel(message.createdAt)}</p>}
              <MessageBubble
                message={message}
                state={seen ? `${messageTime(message.createdAt)} · Seen` : messageTime(message.createdAt)}
                signature={!message.mine && message.by ? `${message.by} · ${thread.person.name}` : message.mine && message.by && !message.byYou ? message.by : null}
                compact={compact}
                otherName={thread.person.name}
                actions={thread.canReply ? actionsFor(message) : undefined}
              />
            </Fragment>
          );
        })}
        {pending.map((item) => (
          <MessageBubble
            key={item.clientId}
            compact={compact}
            message={{ mine: true, text: item.text, work: item.work, images: item.images }}
            state={
              item.failed ? (
                <button
                  type="button"
                  className="flex items-center gap-1 text-destructive hover:underline"
                  onClick={() => {
                    setPending((list) => list.map((p) => (p.clientId === item.clientId ? { ...p, failed: false } : p)));
                    deliver({ ...item, failed: false });
                  }}
                >
                  <AlertCircle className="size-3" aria-hidden /> Not sent. Try again
                </button>
              ) : (
                "Sending..."
              )
            }
          />
        ))}
      </div>
      {canOffer && (
        <OfferDialog
          open={offering}
          onOpenChange={setOffering}
          conversationId={conversationId}
          personName={thread.person.name}
          actAs={actAs}
          messages={thread.messages}
          onOffered={(message) => {
            stickToBottom.current = true;
            update(message);
            onActivity();
          }}
        />
      )}
      {typing && (
        <p className="flex items-center gap-2 px-4 pb-1 text-xs text-muted-foreground" aria-live="polite">
          <span className="flex gap-0.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </span>
          {typing} is typing
        </p>
      )}
      {thread.canReply ? (
        <Composer
          key={editing?._id ?? "new"}
          onSend={send}
          work={work}
          onClearWork={() => setWork(null)}
          compact={compact}
          replying={replyTo ? { name: replyTo.mine ? "yourself" : thread.person.name, text: preview(replyTo) } : null}
          onCancelReply={() => setReplyTo(null)}
          editing={editing ? { text: editing.text } : null}
          onCancelEdit={() => setEditing(null)}
          onTyping={sayTyping}
        />
      ) : (
        <p className="border-t bg-card p-4 text-center text-sm text-muted-foreground">{thread.reason}</p>
      )}
      <ReportDialog
        targetType="message"
        targetId={reporting?._id ?? ""}
        open={Boolean(reporting)}
        onOpenChange={(open) => !open && setReporting(null)}
        actAs={actingStudio}
      />
    </>
  );
}

export function NewThread({
  personId,
  workId,
  onActivity,
  actAs,
  header: Header = ThreadHeader,
  compact,
  onStarted,
}: { personId: string; workId: string | null; onActivity: () => void; onStarted?: (conversationId: string) => void } & WindowOptions) {
  const router = useRouter();
  const as = actAsInit(actAs);
  const base = inboxBase(usePathname());
  const [opening, setOpening] = useState<Opening | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [work, setWork] = useState<MessageWork | null>(null);
  const [sending, setSending] = useState<Pending | null>(null);

  useEffect(() => {
    let alive = true;
    authedFetch<Opening>(`/messages/with/${personId}${workId ? `?work=${workId}` : ""}`, as)
      .then((data) => {
        if (!alive) return;
        if (data.conversationId) {
          if (onStarted) onStarted(data.conversationId);
          else router.replace(messagesPath({ conversation: data.conversationId, work: workId ?? undefined }, base));
          return;
        }
        setOpening(data);
        setWork(data.work);
      })
      .catch((err: Error) => alive && setError(err.message));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personId, workId, router, base, actAs]);

  const send = async ({ text, work: attached, images }: Outgoing) => {
    const item: Pending = { clientId: newClientId(), text, work: attached, images, replyTo: null, failed: false };
    setSending(item);
    try {
      const result = await sendJson<{ conversationId: string }>(`/messages/with/${personId}`, "POST", { text, clientId: item.clientId, workId: attached?._id, images }, actAs);
      onActivity();
      if (onStarted) onStarted(result.conversationId);
      else router.replace(messagesPath({ conversation: result.conversationId }, base));
    } catch (err) {
      setSending(null);
      toast.error((err as Error).message);
    }
  };

  if (error) return <p className="m-auto max-w-sm p-6 text-center text-sm text-muted-foreground">{error}</p>;
  if (!opening) return <Loader2 className="m-auto size-6 animate-spin text-muted-foreground" aria-label="Loading" />;

  const first = opening.person.name.split(" ")[0];
  const headerProps: HeaderProps = {
    person: opening.person,
    blocked: opening.blockedByYou,
    onBlockChange: (blocked) => setOpening({ ...opening, blockedByYou: blocked, canMessage: !blocked && opening.canMessage, reason: blocked ? "You cannot message this person" : opening.reason }),
  };
  return (
    <>
      <Header {...headerProps} />
      <div className={cn("flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden px-3 py-4 [scrollbar-width:thin]", !compact && "sm:px-6")}>
        {sending ? (
          <div className="mt-auto">
            <MessageBubble message={{ mine: true, text: sending.text, work: sending.work, images: sending.images }} state="Sending..." compact={compact} />
          </div>
        ) : (
          <div className="m-auto flex max-w-sm flex-col items-center gap-3 text-center">
            <Face name={opening.person.name} image={opening.person.image} size={compact ? 56 : 72} />
            <p className={compact ? "text-xl" : "text-2xl"}>Say hello to {first}</p>
            <p className="text-sm text-muted-foreground">{opening.canMessage ? "Be kind and specific. Artists love hearing what drew you to their work." : opening.reason}</p>
          </div>
        )}
      </div>
      {opening.canMessage && <Composer onSend={send} work={work} onClearWork={() => setWork(null)} placeholder={`Write to ${first}`} compact={compact} />}
    </>
  );
}
