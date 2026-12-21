"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ago } from "@/lib/community";
import { isLive, useLiveEvent } from "@/lib/realtime";
import { useMyStudios, useStudioUpkeep } from "@/lib/studio";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

type Note = { _id: string; type: string; message: string; link: string; read: boolean; createdAt: string; studio?: { id: string; name: string } };

export default function NotificationBell() {
  // the bell is there for every signed-in person, so it also keeps their studio rights fresh
  useStudioUpkeep();
  const [data, setData] = useState<{ items: Note[]; unread: number } | null>(null);
  const [open, setOpen] = useState(false);
  // a note about one of your studios links into that studio's workspace; it says which studio, so "your earnings" is never read as your own
  const studios = useMyStudios(true);
  const studioOf = (note: Note) => {
    if (note.studio) return note.studio.name;
    const id = note.link.match(/^\/dashboard\/studio\/([a-f\d]{24})/i)?.[1];
    return id ? (studios?.find((studio) => studio._id === id)?.name ?? "your studio") : null;
  };

  const load = useCallback(() => {
    authedFetch<{ items: Note[]; unread: number }>("/notifications")
      .then(setData)
      .catch(() => null);
  }, []);

  useEffect(() => {
    load();
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      if (document.visibilityState === "visible" && (!isLive() || tick % 5 === 0)) load();
    }, 60_000);
    return () => clearInterval(timer);
  }, [load]);

  useLiveEvent((event) => {
    if (event.kind === "notification") load();
  });

  const readAll = async () => {
    await sendJson("/notifications/read-all", "PATCH").catch(() => null);
    load();
  };

  const readOne = (note: Note) => {
    setOpen(false);
    if (!note.read) sendJson(`/notifications/${note._id}/read`, "PATCH").then(load).catch(() => null);
  };

  const unread = data?.unread ?? 0;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) load();
      }}
    >
      <PopoverTrigger className="relative flex size-10 items-center justify-center rounded-full hover:bg-soft" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">{unread > 9 ? "9+" : unread}</span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-1.5rem))] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          {unread > 0 && (
            <button type="button" onClick={readAll} className="text-xs text-primary hover:underline">
              Mark all as read
            </button>
          )}
        </div>
        {!data ? (
          <div className="m-4 h-24 animate-pulse rounded bg-soft" />
        ) : data.items.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nothing yet. Follows, comments, orders and reviews will show up here.</p>
        ) : (
          <ul className="max-h-[26rem] divide-y overflow-y-auto">
            {data.items.map((note) => (
              <li key={note._id}>
                <Link href={note.link} onClick={() => readOne(note)} className={cn("flex gap-3 px-4 py-3 text-sm hover:bg-soft", !note.read && "bg-primary/5")}>
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", note.read ? "bg-transparent" : "bg-primary")} aria-hidden />
                  <span className="min-w-0">
                    {studioOf(note) && <span className="mb-0.5 block text-xs font-semibold text-primary">For {studioOf(note)}</span>}
                    <span className="block leading-snug">{note.message}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{ago(note.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
