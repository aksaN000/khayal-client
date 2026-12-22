"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ago } from "@/lib/community";
import { type Note, useNoteStudio } from "@/lib/notes";
import { authedFetch, sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

// The full list behind the bell: the last hundred notes, with the same studio labels.
export default function NotificationsList() {
  const [data, setData] = useState<{ items: Note[]; unread: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const studioOf = useNoteStudio();

  const load = useCallback(() => {
    authedFetch<{ items: Note[]; unread: number }>("/notifications?limit=100")
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) return <p className="mt-8 text-muted-foreground">Your notifications could not load. Please refresh the page.</p>;
  if (!data)
    return (
      <div className="mt-8 flex flex-col gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse bg-soft" />
        ))}
      </div>
    );

  return (
    <div className="mt-8">
      {data.unread > 0 && (
        <button type="button" onClick={() => sendJson("/notifications/read-all", "PATCH").then(load).catch(() => null)} className="mb-3 inline-flex h-8 items-center rounded-full border px-3.5 text-[13px] font-medium hover:bg-soft">
          Mark all as read
        </button>
      )}
      {data.items.length === 0 ? (
        <p className="border bg-card p-8 text-center text-muted-foreground">Nothing yet. Follows, comments, orders and reviews will show up here.</p>
      ) : (
        <ul className="divide-y border bg-card">
          {data.items.map((note) => (
            <li key={note._id}>
              <Link
                href={note.link}
                onClick={() => !note.read && sendJson(`/notifications/${note._id}/read`, "PATCH").catch(() => null)}
                className={cn("flex gap-3 px-5 py-4 hover:bg-soft", !note.read && "bg-primary/5")}
              >
                <span className={cn("mt-2 size-2 shrink-0 rounded-full", note.read ? "bg-transparent" : "bg-primary")} aria-hidden />
                {!note.read && <span className="sr-only">Unread: </span>}
                <span className="min-w-0">
                  {studioOf(note) && <span className="mb-0.5 block text-xs font-semibold text-primary">For {studioOf(note)}</span>}
                  <span className="block leading-snug">{note.message}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{ago(note.createdAt)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
