"use client";

import { Maximize2, Minus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect } from "react";
import { MenuFace } from "@/components/ui/menu-parts";
import { type ChatWindow, closeChat, describeChat, settleChat, toggleChat, useChats, useDockRoom } from "@/lib/chat-dock";
import { useIdentityReady, useMessagingAs } from "@/lib/identity";
import { messagesPath, refreshUnread } from "@/lib/messages";
import { inboxFor } from "@/lib/workspace";
import { cn } from "@/lib/utils";
import ThreadView, { type HeaderProps, NewThread } from "./ThreadView";
import RoleNote from "@/components/layout/RoleNote";

const HIDDEN = [/^\/messages/, /^\/dashboard\/studio\/[^/]+\/inbox/, /^\/checkout/, /^\/receipt/, /^\/login/, /^\/register/, /^\/rubai/];

function WindowBar({ chat, face, href }: { chat: ChatWindow; face: { name: string; image: string | null } | null; href: string }) {
  const { studio, held } = useMessagingAs();
  const writingAs = studio ? `as ${studio.name}` : held ? "as yourself" : null;
  return (
    <div className={cn("flex items-center gap-2 border-b px-2 py-1.5", chat.minimized && "border-b-0")}>
      <button type="button" onClick={() => toggleChat(chat.key)} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 text-left hover:bg-soft" aria-expanded={!chat.minimized}>
        <MenuFace name={face?.name ?? "..."} image={face?.image ?? null} size={30} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{face?.name ?? "Opening..."}</span>
          {writingAs && <span className="block truncate text-[11px] text-muted-foreground">{writingAs}</span>}
        </span>
      </button>
      <button
        type="button"
        onClick={() => toggleChat(chat.key)}
        className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground"
        aria-label={chat.minimized ? "Open" : "Minimise"}
      >
        <Minus className="size-4" />
      </button>
      <Link href={href} className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground" aria-label="Open in Messages">
        <Maximize2 className="size-3.5" />
      </Link>
      <button
        type="button"
        onClick={() => closeChat(chat.key)}
        className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground"
        aria-label="Close"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

const WindowContext = createContext<{ chat: ChatWindow; href: string } | null>(null);

function WindowHeader({ person }: HeaderProps) {
  const { chat, href } = useContext(WindowContext)!;
  const face = { name: person.name, image: person.image };
  useEffect(() => {
    describeChat(chat.key, face);
  }, [chat.key, face.name, face.image]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <WindowBar chat={chat} face={face} href={href} />
      <RoleNote permission="messages" />
    </>
  );
}

function Window({ chat }: { chat: ChatWindow }) {
  const actAs = chat.as ?? "";
  const href = messagesPath(
    {
      conversation: chat.conversation ?? undefined,
      person: chat.conversation ? undefined : (chat.person ?? undefined),
      work: chat.work ?? undefined,
    },
    inboxFor(chat.as),
  );
  return (
    <WindowContext.Provider value={{ chat, href }}>
      <section
        aria-label={`Conversation with ${chat.face?.name ?? "someone"}`}
        className={cn("flex w-[21rem] flex-col overflow-hidden rounded-t-2xl border border-b-0 bg-card shadow-2xl shadow-foreground/15", chat.minimized ? "h-auto" : "h-[30rem]")}
      >
        {chat.minimized ? (
          <WindowBar chat={chat} face={chat.face} href={href} />
        ) : chat.conversation ? (
          <ThreadView key={chat.conversation} conversationId={chat.conversation} workId={chat.work} onActivity={refreshUnread} actAs={actAs} header={WindowHeader} compact />
        ) : (
          <NewThread personId={chat.person!} workId={chat.work} onActivity={refreshUnread} actAs={actAs} header={WindowHeader} compact onStarted={(id) => settleChat(chat.key, id)} />
        )}
      </section>
    </WindowContext.Provider>
  );
}

// Small chat windows that stay open while you move around Khayal, as whoever you are using it as.
export default function ChatDock() {
  const pathname = usePathname();
  const voice = useMessagingAs().studio?._id ?? null;
  const ready = useIdentityReady();
  const room = useDockRoom();
  // only windows that fit are mounted, so a hidden one never marks a conversation as read
  const chats = useChats()
    .filter((chat) => chat.as === voice)
    .slice(-Math.max(room, 1));
  if (!ready || room === 0 || chats.length === 0 || HIDDEN.some((pattern) => pattern.test(pathname))) return null;
  return (
    <div className="pointer-events-none fixed bottom-0 right-[5.5rem] z-40 flex items-end gap-3 print:hidden">
      {chats.map((chat) => (
        <div key={chat.key} className="pointer-events-auto">
          <Window chat={chat} />
        </div>
      ))}
    </div>
  );
}

export function useDockOpen() {
  const voice = useMessagingAs().studio?._id ?? null;
  return useChats().some((chat) => chat.as === voice);
}
