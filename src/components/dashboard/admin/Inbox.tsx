"use client";

import { Check, Inbox as InboxIcon, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

type Message = { _id: string; name: string; email: string; topic: string; message: string; status: "new" | "read"; createdAt: string };

const when = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));

export default function Inbox() {
  const [filter, setFilter] = useState<"new" | "all">("new");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApiData<{ items: Message[]; unread: number; all: number; meta: { page: number; totalPages: number } }>(`/contact?show=${filter}&page=${page}`);
  const [busy, setBusy] = useState<string | null>(null);

  const unread = data?.unread ?? 0;
  const shown = data?.items ?? [];

  const markRead = async (message: Message, quiet = false) => {
    if (message.status === "read") return;
    setBusy(message._id);
    try {
      await sendJson(`/contact/${message._id}/read`, "PATCH");
      if (!quiet) toast.success("Marked as read");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Filter messages">
          {(
            [
              ["new", `Unread${data ? ` (${unread})` : ""}`],
              ["all", `All${data ? ` (${data.all})` : ""}`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={filter === value}
              onClick={() => {
                setFilter(value);
                setPage(1);
              }}
              className={cn("rounded-full border px-4 py-1.5 text-sm", filter === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Reply opens your own email app and marks the note as read here.</p>
      </div>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-32 animate-pulse bg-soft" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          icon={InboxIcon}
          title={filter === "new" ? "All caught up" : "No messages yet"}
          text={filter === "new" ? "Every message has been read. Switch to All to see past ones." : "Messages from the contact page will appear here."}
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {shown.map((message) => {
            const isNew = message.status === "new";
            return (
              <li key={message._id} className={cn("relative border bg-card p-5", isNew && "border-l-4 border-l-primary")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {message.name} <span className="font-normal text-muted-foreground">· {message.email}</span>
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-primary">{message.topic}</span>
                      <span className="text-muted-foreground">{when(message.createdAt)}</span>
                    </p>
                  </div>
                  {isNew ? <StatusBadge tone="warning">Unread</StatusBadge> : <StatusBadge tone="muted">Read</StatusBadge>}
                </div>
                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{message.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.topic}`)}`}
                    onClick={() => markRead(message, true)}
                    className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-soft"
                  >
                    <Mail className="size-4" aria-hidden /> Reply by email
                  </a>
                  {isNew && (
                    <button
                      type="button"
                      disabled={busy === message._id}
                      onClick={() => markRead(message)}
                      className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-soft disabled:opacity-50"
                    >
                      <Check className="size-4" aria-hidden /> Mark as read
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {data && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
