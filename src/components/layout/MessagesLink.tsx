"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ConversationRow } from "@/components/messages/Inbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { openChat } from "@/lib/chat-dock";
import { useMessagingAs } from "@/lib/identity";
import RoleNote from "./RoleNote";
import { type Conversation, POLL_BADGE_MS, refreshUnread, unreadFor, useUnreadCounts } from "@/lib/messages";
import { isLive, useLiveEvent } from "@/lib/realtime";
import { actAsInit, authedFetch } from "@/lib/use-api";
import { inboxFor } from "@/lib/workspace";
import { cn } from "@/lib/utils";

const QUICK = 8;
const iconStyle = "relative size-10 items-center justify-center rounded-full hover:bg-soft";

function Count({ unread }: { unread: number }) {
  if (!unread) return null;
  return (
    <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">
      {unread > 9 ? "9+" : unread}
    </span>
  );
}

export default function MessagesLink() {
  const voice = useMessagingAs().studio;
  const as = voice?._id ?? null;
  const unread = unreadFor(useUnreadCounts(), as);
  const inbox = inboxFor(as);
  const [items, setItems] = useState<Conversation[] | null>(null);
  const [open, setOpen] = useState(false);
  const label = unread ? `Messages, ${unread} unread` : "Messages";

  useLiveEvent((event) => {
    if (event.kind === "message" || event.kind === "read") refreshUnread();
  });
  useEffect(() => {
    refreshUnread();
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      if (document.visibilityState !== "visible" || (isLive() && tick % 4)) return;
      refreshUnread();
    }, POLL_BADGE_MS);
    return () => clearInterval(timer);
  }, []);

  const toggle = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    setItems(null);
    authedFetch<Conversation[]>("/messages", actAsInit(as ?? ""))
      .then((list) => setItems(list.filter((item) => !item.archived).slice(0, QUICK)))
      .catch(() => setItems([]));
  };

  return (
    <>
      <Link href={inbox} className={cn(iconStyle, "hidden sm:flex lg:hidden")} aria-label={label}>
        <MessageCircle className="size-5" />
        <Count unread={unread} />
      </Link>
      {/* a panel of links, so it is a popover that Tab moves through, not a menu that expects menu items */}
      <Popover open={open} onOpenChange={toggle}>
        <PopoverTrigger className={cn(iconStyle, "hidden focus-visible:ring-2 focus-visible:ring-ring lg:flex")} aria-label={label}>
          <MessageCircle className="size-5" />
          <Count unread={unread} />
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={10} collisionPadding={12} aria-label="Recent messages" className="w-[23rem] p-2">
          <div className="flex items-baseline justify-between px-2.5 pb-2 pt-1">
            <p className="font-display text-xl">{voice ? `${voice.name} inbox` : "Messages"}</p>
            <Link href={inbox} onClick={() => setOpen(false)} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              See all
            </Link>
          </div>
          <RoleNote permission="messages" className="mx-1 mb-2 rounded-lg" />
          {items === null ? (
            <div className="flex flex-col gap-2 p-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-lg bg-soft" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="px-2.5 pb-3 text-sm text-muted-foreground">No conversations yet. Write to an artist from their profile, or ask about a work from its page.</p>
          ) : (
            <ul className="max-h-[26rem] overflow-y-auto">
              {items.map((item) => (
                <li key={item._id}>
                  <ConversationRow
                    item={item}
                    size={40}
                    onOpen={() => {
                      setOpen(false);
                      openChat({ conversation: item._id }, as);
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}
