"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { POLL_BADGE_MS, refreshUnread, useUnreadMessages } from "@/lib/messages";
import { isLive, useLiveEvent } from "@/lib/realtime";
import { cn } from "@/lib/utils";

export default function MessagesLink({ className }: { className?: string }) {
  const unread = useUnreadMessages();
  useLiveEvent((event) => {
    if (event.kind !== "notification") refreshUnread();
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

  return (
    <Link href="/messages" className={cn("relative size-10 items-center justify-center rounded-full hover:bg-soft", className)} aria-label={unread ? `Messages, ${unread} unread` : "Messages"}>
      <MessageCircle className="size-5" />
      {unread > 0 && (
        <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">{unread > 9 ? "9+" : unread}</span>
      )}
    </Link>
  );
}
