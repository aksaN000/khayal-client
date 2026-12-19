"use client";

import { AlertCircle, ArrowLeft, BadgeCheck, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import BlockButton from "@/components/community/BlockButton";
import { Face } from "@/components/community/PostCard";
import ReportDialog from "@/components/community/ReportDialog";
import { personLabel } from "@/lib/community";
import {
  dayLabel,
  type Message,
  type MessagePerson,
  type MessageWork,
  messagesPath,
  messageTime,
  newClientId,
  type Opening,
  personHref,
  pollDelay,
  type Thread,
} from "@/lib/messages";
import { apiFetch } from "@/lib/api";
import { isLive, useLiveEvent } from "@/lib/realtime";
import type { Listing } from "@/lib/listing";
import { authedFetch, sendJson } from "@/lib/use-api";
import { inboxBase } from "@/lib/workspace";
import { cn } from "@/lib/utils";
import Composer from "./Composer";

type Pending = { clientId: string; text: string; work: MessageWork | null; failed: boolean };

const mergeBySeq = (current: Message[], incoming: Message[]) => {
  const bySeq = new Map(current.map((m) => [m.seq, m]));
  for (const message of incoming) bySeq.set(message.seq, message);
  return [...bySeq.values()].sort((a, b) => a.seq - b.seq);
};

export function ThreadHeader({ person, blocked, onBlockChange }: { person: MessagePerson; blocked: boolean; onBlockChange: (blocked: boolean) => void }) {
  const pathname = usePathname();
  return (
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
      </div>
    </div>
  );
}

function WorkCard({ work, mine }: { work: MessageWork; mine: boolean }) {
  return (
    <Link href={`/listings/${work._id}`} className={cn("mb-1.5 flex items-center gap-3 p-2 text-sm", mine ? "bg-primary-foreground/15" : "bg-background")}>
      <span className="relative size-12 shrink-0 overflow-hidden bg-soft">{work.image && <Image src={work.image} alt="" fill sizes="48px" className="object-cover" />}</span>
      <span className="min-w-0">
        <span className="block text-xs opacity-75">About this work</span>
        <span className="block truncate font-medium">{work.title}</span>
      </span>
    </Link>
  );
}

function Bubble({ mine, text, work, time, state, signature }: { mine: boolean; text: string; work: MessageWork | null; time?: string; state?: React.ReactNode; signature?: string | null }) {
  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
      <div className={cn("max-w-[85%] rounded-2xl px-3.5 py-2 text-[15px] leading-relaxed sm:max-w-[70%]", mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-soft")}>
        {work && <WorkCard work={work} mine={mine} />}
        {text && <p className="whitespace-pre-wrap break-words">{text}</p>}
      </div>
      {(time || state || signature) && (
        <span className="mt-0.5 px-1 text-[11px] text-muted-foreground">
          {signature && <span className="font-semibold">{signature} · </span>}
          {state ?? time}
        </span>
      )}
    </div>
  );
}

export default function ThreadView({ conversationId, workId, onActivity }: { conversationId: string; workId: string | null; onActivity: () => void }) {
  const [thread, setThread] = useState<Thread | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [work, setWork] = useState<MessageWork | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const lastSeq = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const quiet = useRef(0);
  const checkNow = useRef<() => void>(() => undefined);

  const absorb = (incoming: Thread, replace = false) => {
    const newest = incoming.messages.at(-1)?.seq ?? 0;
    lastSeq.current = Math.max(lastSeq.current, newest);
    setThread((prev) => (prev && !replace ? { ...incoming, hasMore: prev.hasMore, messages: mergeBySeq(prev.messages, incoming.messages) } : incoming));
    if (incoming.messages.some((m) => !m.mine)) onActivity();
  };

  useEffect(() => {
    let alive = true;
    authedFetch<Thread>(`/messages/${conversationId}`)
      .then((data) => alive && absorb(data, true))
      .catch((err: Error) => alive && setError(err.message));
    let timer: ReturnType<typeof setTimeout>;
    checkNow.current = () => {
      clearTimeout(timer);
      quiet.current = 0;
      authedFetch<Thread>(`/messages/${conversationId}?after=${lastSeq.current}`)
        .then((data) => alive && absorb(data))
        .catch(() => null)
        .finally(() => alive && poll());
    };
    const poll = () => {
      timer = setTimeout(async () => {
        if (document.visibilityState === "visible") {
          const data = await authedFetch<Thread>(`/messages/${conversationId}?after=${lastSeq.current}`).catch(() => null);
          if (!alive) return;
          if (data) {
            quiet.current = data.messages.length ? 0 : quiet.current + 1;
            absorb(data);
          }
        }
        if (alive) poll();
      }, isLive() ? Math.max(20_000, pollDelay(quiet.current)) : pollDelay(quiet.current));
    };
    poll();
    const wake = () => {
      if (document.visibilityState === "visible") quiet.current = 0;
    };
    document.addEventListener("visibilitychange", wake);
    return () => {
      alive = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useLiveEvent((event) => {
    if (event.conversationId === conversationId) checkNow.current();
  });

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

  const deliver = async (item: Pending) => {
    try {
      const message = await sendJson<Message>(`/messages/${conversationId}`, "POST", { text: item.text, clientId: item.clientId, workId: item.work?._id });
      lastSeq.current = Math.max(lastSeq.current, message.seq);
      quiet.current = 0;
      setThread((prev) => (prev ? { ...prev, messages: mergeBySeq(prev.messages, [message]) } : prev));
      setPending((list) => list.filter((p) => p.clientId !== item.clientId));
      onActivity();
    } catch (err) {
      setPending((list) => list.map((p) => (p.clientId === item.clientId ? { ...p, failed: true } : p)));
      toast.error((err as Error).message);
    }
  };

  const send = (text: string, attached: MessageWork | null) => {
    const item = { clientId: newClientId(), text, work: attached, failed: false };
    stickToBottom.current = true;
    setPending((list) => [...list, item]);
    deliver(item);
  };

  const loadOlder = async () => {
    const box = scroller.current;
    const first = thread?.messages[0]?.seq;
    if (!box || !first || loadingOlder) return;
    setLoadingOlder(true);
    const before = box.scrollHeight;
    try {
      const older = await authedFetch<Thread>(`/messages/${conversationId}?before=${first}`);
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

  return (
    <>
      <ThreadHeader
        person={thread.person}
        blocked={thread.blockedByYou}
        onBlockChange={() => authedFetch<Thread>(`/messages/${conversationId}`).then((data) => absorb(data, true)).catch(() => null)}
      />
      <div
        ref={scroller}
        onScroll={(event) => {
          const box = event.currentTarget;
          stickToBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
        }}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-4 sm:px-6"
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
              <Bubble
                mine={message.mine}
                text={message.text}
                work={message.work}
                time={messageTime(message.createdAt)}
                state={seen ? `Seen · ${messageTime(message.createdAt)}` : undefined}
                signature={!message.mine && message.by ? `${message.by} · ${thread.person.name}` : message.mine && message.by && !message.byYou ? message.by : null}
              />
            </Fragment>
          );
        })}
        {pending.map((item) => (
          <Bubble
            key={item.clientId}
            mine
            text={item.text}
            work={item.work}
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
      {thread.canReply ? (
        <Composer onSend={send} work={work} onClearWork={() => setWork(null)} />
      ) : (
        <p className="border-t bg-card p-4 text-center text-sm text-muted-foreground">{thread.reason}</p>
      )}
    </>
  );
}

export function NewThread({ personId, workId, onActivity }: { personId: string; workId: string | null; onActivity: () => void }) {
  const router = useRouter();
  const base = inboxBase(usePathname());
  const [opening, setOpening] = useState<Opening | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [work, setWork] = useState<MessageWork | null>(null);
  const [sending, setSending] = useState<Pending | null>(null);

  useEffect(() => {
    let alive = true;
    authedFetch<Opening>(`/messages/with/${personId}${workId ? `?work=${workId}` : ""}`)
      .then((data) => {
        if (!alive) return;
        if (data.conversationId) {
          router.replace(messagesPath({ conversation: data.conversationId, work: workId ?? undefined }, base));
          return;
        }
        setOpening(data);
        setWork(data.work);
      })
      .catch((err: Error) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [personId, workId, router, base]);

  const send = async (text: string, attached: MessageWork | null) => {
    const item = { clientId: newClientId(), text, work: attached, failed: false };
    setSending(item);
    try {
      const result = await sendJson<{ conversationId: string }>(`/messages/with/${personId}`, "POST", { text, clientId: item.clientId, workId: attached?._id });
      onActivity();
      router.replace(messagesPath({ conversation: result.conversationId }, base));
    } catch (err) {
      setSending(null);
      toast.error((err as Error).message);
    }
  };

  if (error) return <p className="m-auto max-w-sm p-6 text-center text-sm text-muted-foreground">{error}</p>;
  if (!opening) return <Loader2 className="m-auto size-6 animate-spin text-muted-foreground" aria-label="Loading" />;

  const first = opening.person.name.split(" ")[0];
  return (
    <>
      <ThreadHeader
        person={opening.person}
        blocked={opening.blockedByYou}
        onBlockChange={(blocked) => setOpening({ ...opening, blockedByYou: blocked, canMessage: !blocked && opening.canMessage, reason: blocked ? "You cannot message this person" : opening.reason })}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-4 sm:px-6">
        {sending ? (
          <div className="mt-auto">
            <Bubble mine text={sending.text} work={sending.work} state="Sending..." />
          </div>
        ) : (
          <div className="m-auto flex max-w-sm flex-col items-center gap-3 text-center">
            <Face name={opening.person.name} image={opening.person.image} size={72} />
            <p className="text-2xl">Say hello to {first}</p>
            <p className="text-sm text-muted-foreground">
              {opening.canMessage ? "Be kind and specific. Artists love hearing what drew you to their work." : opening.reason}
            </p>
          </div>
        )}
      </div>
      {opening.canMessage && <Composer onSend={send} work={work} onClearWork={() => setWork(null)} placeholder={`Write to ${first}`} />}
    </>
  );
}
