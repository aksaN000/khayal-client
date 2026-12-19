"use client";

import { MessagesSquare } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { type Conversation, POLL_INBOX_MS, refreshUnread } from "@/lib/messages";
import { useLiveEvent } from "@/lib/realtime";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import Inbox from "./Inbox";
import ThreadView, { NewThread } from "./ThreadView";

export default function MessagesView({ conversationId, personId, workId, embedded = false, title }: { conversationId: string | null; personId: string | null; workId: string | null; embedded?: boolean; title?: string }) {
  const [items, setItems] = useState<Conversation[] | null>(null);
  const open = Boolean(conversationId || personId);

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
      <div className={cn("grid grid-cols-1 border bg-card md:grid-cols-[340px_1fr]", embedded ? "h-[calc(100dvh-14rem)] min-h-[28rem]" : "h-[calc(100dvh-5rem)] border-x-0 md:h-[calc(100dvh-9rem)] md:border-x")}>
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
              <p className="text-2xl text-foreground">Your conversations</p>
              <p className="text-sm">Choose a conversation, or write to an artist from their profile.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
