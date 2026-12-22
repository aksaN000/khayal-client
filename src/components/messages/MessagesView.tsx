"use client";

import { MessagesSquare } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { type Conversation, POLL_INBOX_MS, refreshUnread } from "@/lib/messages";
import { useMessagingAs } from "@/lib/identity";
import { useLiveEvent } from "@/lib/realtime";
import { inboxFor } from "@/lib/workspace";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import Inbox from "./Inbox";
import ThreadView, { NewThread } from "./ThreadView";

export default function MessagesView({ conversationId, personId, workId, embedded = false, title }: { conversationId: string | null; personId: string | null; workId: string | null; embedded?: boolean; title?: string }) {
  const [items, setItems] = useState<Conversation[] | null>(null);
  const open = Boolean(conversationId || personId);
  // working as a studio, this page is still the person's own inbox; say so, and point to the studio's
  const studio = useMessagingAs().studio;
  const note = !embedded && studio;

  const loadInbox = useCallback(() => {
    authedFetch<Conversation[]>("/messages")
      .then(setItems)
      .catch(() => setItems((current) => current ?? []));
  }, []);

  useEffect(() => {
    loadInbox();
    const timer = setInterval(() => document.visibilityState === "visible" && loadInbox(), POLL_INBOX_MS);
    return () => clearInterval(timer);
  }, [loadInbox]);

  useLiveEvent((event) => {
    if (event.kind === "message") loadInbox();
  });

  const onActivity = useCallback(() => {
    loadInbox();
    refreshUnread();
  }, [loadInbox]);

  return (
    <div className={embedded ? "w-full" : "mx-auto w-full max-w-6xl md:px-8 md:py-8 2xl:max-w-[88rem]"}>
      {note && (
        <p className="border-b bg-primary/5 px-4 py-2.5 text-sm md:border md:border-b-0">
          These are your own messages, and replies here go out under your name.{" "}
          <Link href={inboxFor(studio._id)} className="font-semibold text-primary underline-offset-4 hover:underline">
            Open {studio.name}&apos;s inbox
          </Link>
        </p>
      )}
      <div
        data-full-height=""
        className={cn(
          "grid grid-cols-1 border bg-card md:grid-cols-[340px_1fr]",
          embedded
            ? // in a dashboard on a phone the inbox fills the space under the header and the breadcrumb bar, edge to edge
              "h-[calc(100dvh-7rem-var(--tabbar,0px))] max-sm:-mx-4 max-sm:-mt-6 sm:max-md:-mx-6 sm:max-md:-mt-8 max-md:-mb-8 max-md:border-x-0 sm:h-[calc(100dvh-8rem-var(--tabbar,0px))] md:h-[calc(100dvh-14rem)] md:min-h-[28rem]"
            : note
              ? "h-[calc(100dvh-6.75rem-var(--tabbar,0px))] border-x-0 sm:h-[calc(100dvh-7.75rem)] md:h-[calc(100dvh-11.75rem)] md:border-x"
              : "h-[calc(100dvh-4rem-var(--tabbar,0px))] border-x-0 sm:h-[calc(100dvh-5rem)] md:h-[calc(100dvh-9rem)] md:border-x",
        )}
      >
        <aside className={cn("min-h-0 min-w-0 flex-col md:flex md:border-r", open ? "hidden" : "flex")} aria-label="Conversations">
          <Inbox items={items} activeId={conversationId} title={title} />
        </aside>
        <section className={cn("min-h-0 min-w-0 flex-col md:flex", open ? "flex" : "hidden")} aria-label="Conversation">
          {conversationId ? (
            <ThreadView key={conversationId} conversationId={conversationId} workId={workId} onActivity={onActivity} />
          ) : personId ? (
            <NewThread key={`${personId}:${workId}`} personId={personId} workId={workId} onActivity={onActivity} />
          ) : (
            <div className="m-auto flex max-w-xs flex-col items-center gap-3 p-6 text-center text-muted-foreground">
              <MessagesSquare className="size-10" aria-hidden />
              <p className="font-display text-2xl text-foreground">Your conversations</p>
              <p className="text-sm">Choose a conversation to read it here.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
