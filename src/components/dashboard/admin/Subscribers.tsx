"use client";

import { Mail, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { downloadCsv, TableToolbar } from "@/components/dashboard/table";
import { EmptyState } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";

type Subscriber = { _id: string; email: string; createdAt: string };

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

// The people who asked for Letters from Khayal: an address and the day they signed up, nothing else.
export default function Subscribers() {
  const [page, setPage] = useState(1);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const { data, error, reload } = useApiData<{ items: Subscriber[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(
    `/newsletter?page=${page}&search=${encodeURIComponent(search)}`,
  );
  const [busy, setBusy] = useState<string | null>(null);

  const remove = async (subscriber: Subscriber) => {
    setBusy(subscriber._id);
    try {
      await sendJson(`/newsletter/${subscriber._id}`, "DELETE");
      toast.success(`${subscriber.email} will no longer get the letters`);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <form
        role="search"
        className="relative max-w-sm"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(text.trim());
          setPage(1);
        }}
      >
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Search by email"
          aria-label="Search subscribers by email"
          className="h-10 w-full rounded-full border bg-card pl-10 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </form>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        <EmptyState icon={Mail} title={search ? "No one matches that" : "No one has signed up yet"} text={search ? "Try another part of the address." : "Addresses from the footer form appear here."} />
      ) : (
        <>
          <TableToolbar
            page={data.meta.page}
            limit={data.meta.limit}
            total={data.meta.total}
            noun="subscribers"
            hint={false}
            onExport={() => downloadCsv("khayal-letters.csv", ["Email", "Signed up"], data.items.map((s) => [s.email, s.createdAt.slice(0, 10)]))}
          />
          <ul className="divide-y border bg-card">
            {data.items.map((subscriber) => (
              <li key={subscriber._id} className="flex items-center justify-between gap-3 px-5 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{subscriber.email}</span>
                  <span className="text-xs text-muted-foreground">Signed up {day(subscriber.createdAt)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => remove(subscriber)}
                  disabled={busy === subscriber._id}
                  aria-label={`Remove ${subscriber.email}`}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground disabled:opacity-40"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
