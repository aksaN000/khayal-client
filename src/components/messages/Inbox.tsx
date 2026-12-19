"use client";

import { BadgeCheck, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { inboxBase } from "@/lib/workspace";
import { Face } from "@/components/community/PostCard";
import { ago, personLabel } from "@/lib/community";
import { type Conversation, messagesPath } from "@/lib/messages";
import { cn } from "@/lib/utils";

// One conversation in a list: a link on the Messages page, a button in the header's quick list.
export function ConversationRow({ item, active = false, href, onOpen, size = 44 }: { item: Conversation; active?: boolean; href?: string; onOpen?: () => void; size?: number }) {
  const body = (
    <>
      <Face name={item.person.name} image={item.person.image} size={size} />
      <span className="min-w-0 flex-1 text-left">
        <span className="flex items-center gap-1.5">
          <span className={cn("truncate text-sm", item.unread ? "font-semibold" : "font-medium")}>{item.person.name}</span>
          {item.person.isArtist && <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-label="Verified artist" />}
          {item.lastMessage && <span className="ml-auto shrink-0 text-xs text-muted-foreground">{ago(item.lastMessage.at)}</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className={cn("truncate text-[13px]", item.unread ? "text-foreground" : "text-muted-foreground")}>
            {item.lastMessage ? `${item.lastMessage.mine ? "You: " : ""}${item.lastMessage.text}` : personLabel(item.person)}
          </span>
          {item.unread > 0 && (
            <span className="ml-auto flex min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-5 text-primary-foreground">
              <span className="sr-only">Unread: </span>
              {item.unread > 9 ? "9+" : item.unread}
            </span>
          )}
        </span>
      </span>
    </>
  );
  const style = cn("flex w-full items-center gap-3 px-4 py-3 transition-colors", active ? "bg-soft" : "hover:bg-soft/60");
  return href ? (
    <Link href={href} aria-current={active ? "page" : undefined} className={cn(style, "border-b")}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onOpen} className={cn(style, "rounded-lg px-2.5 py-2.5")}>
      {body}
    </button>
  );
}

export default function Inbox({ items, activeId, title = "Messages" }: { items: Conversation[] | null; activeId: string | null; title?: string }) {
  const base = inboxBase(usePathname());
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = (items ?? []).filter((item) => !q || item.person.name.toLowerCase().includes(q) || item.person.businessName?.toLowerCase().includes(q));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b p-4">
        <h1 className="text-3xl">{title}</h1>
        {items && items.length > 4 && (
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="h-9 w-full rounded-full border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {!items ? (
          <div className="flex flex-col gap-3 p-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse bg-soft" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col gap-3 p-6 text-sm text-muted-foreground">
            <p>No conversations yet.</p>
            <p>
              Write to an artist from their profile, or ask about a work from its page.{" "}
              <Link href="/artists" className="font-semibold text-primary underline-offset-4 hover:underline">
                Find artists
              </Link>
            </p>
          </div>
        ) : shown.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No one by that name.</p>
        ) : (
          <ul>
            {shown.map((item) => {
              const active = item._id === activeId;
              return (
                <li key={item._id}>
                  <ConversationRow item={item} active={active} href={messagesPath({ conversation: item._id }, base)} />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
