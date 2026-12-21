"use client";

import { History } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { downloadCsv, TableToolbar } from "@/components/dashboard/table";
import { EmptyState } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import { useApiData } from "@/lib/use-api-data";
import { cn } from "@/lib/utils";

type Entry = { _id: string; adminName: string; action: string; label: string | null; link: string | null; detail: Record<string, unknown>; at: string };

// what each recorded action means, in the words the dashboard uses
const ACTIONS: Record<string, string> = {
  "work.review": "Reviewed a work",
  "work.feature": "Featured a work",
  "work.week": "Chose the work of the week",
  "person.ban": "Changed an account's suspension",
  "person.promote": "Opened a shop for someone",
  "person.verify": "Verified someone or removed a tick",
  "person.closeShop": "Closed a shop",
  "studio.handOver": "Handed a studio to a new owner",
  "order.refund": "Refunded an order",
  "order.decide": "Decided a reported problem",
  "report.resolve": "Handled a report",
  "report.restore": "Put hidden content back",
  "review.visibility": "Hid or showed a review",
  "review.remove": "Removed a review",
  "artist.application": "Decided an artist application",
  "show.create": "Created a show",
  "show.edit": "Edited a show",
  "show.delete": "Deleted a show",
  "category.create": "Created a category",
  "category.edit": "Edited a category",
  "category.delete": "Deleted a category",
  "site.mode": "Switched Demo or Live",
  "site.featured": "Changed how long works stay featured",
  "letters.remove": "Removed someone from the letters",
};

const AREAS = [
  ["", "Everything"],
  ["work", "Works"],
  ["person", "People"],
  ["order", "Orders"],
  ["report", "Reports"],
  ["review", "Reviews"],
  ["artist", "Applications"],
  ["show", "Shows"],
  ["category", "Categories"],
  ["site", "Site"],
] as const;

const when = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(value));
// field names as words: "isHidden" reads "Hidden", "featuredDays" reads "Featured days"
const words = (key: string) => {
  const plain = key.replace(/^is(?=[A-Z])/, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return plain.charAt(0).toUpperCase() + plain.slice(1);
};
const describe = (detail: Record<string, unknown>) =>
  Object.entries(detail)
    .map(([key, value]) => (typeof value === "boolean" ? `${words(key)}: ${value ? "yes" : "no"}` : `${words(key)}: ${String(value)}`))
    .join(" · ");

// Who on the team did what, and when: every admin action that changed something.
export default function TeamLog() {
  const [area, setArea] = useState("");
  const [page, setPage] = useState(1);
  const { data, error } = useApiData<{ items: Entry[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(`/audit?area=${area}&page=${page}`);

  return (
    <div className="flex flex-col gap-5">
      <div className="chip-row scroll-shade-x [--shade-base:var(--background)]" role="tablist" aria-label="Filter the team log">
        {AREAS.map(([value, label]) => (
          <button
            key={value || "all"}
            type="button"
            role="tab"
            aria-selected={area === value}
            onClick={() => {
              setArea(value);
              setPage(1);
            }}
            className={cn("rounded-full border px-4 py-1.5 text-sm", area === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        <EmptyState icon={History} title="Nothing here yet" text="Actions the team takes appear here as they happen." />
      ) : (
        <>
          <TableToolbar
            page={data.meta.page}
            limit={data.meta.limit}
            total={data.meta.total}
            noun="actions"
            hint={false}
            onExport={() =>
              downloadCsv(
                "khayal-team-log.csv",
                ["When", "Who", "Action", "What", "Details"],
                data.items.map((e) => [e.at, e.adminName, ACTIONS[e.action] ?? e.action, e.label ?? "", describe(e.detail)]),
              )
            }
          />
          <ul className="divide-y border bg-card">
            {data.items.map((entry) => (
              <li key={entry._id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                <span className="w-32 shrink-0 text-xs text-muted-foreground">{when(entry.at)}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-semibold">{entry.adminName}</span> <span className="text-muted-foreground">{(ACTIONS[entry.action] ?? entry.action).toLowerCase()}</span>
                  {entry.label &&
                    (entry.link ? (
                      <>
                        {": "}
                        <Link href={entry.link} className="font-display italic text-primary underline-offset-4 hover:underline">
                          {entry.label}
                        </Link>
                      </>
                    ) : (
                      <span className="font-display italic">: {entry.label}</span>
                    ))}
                  {Object.keys(entry.detail).length > 0 && <span className="mt-0.5 block text-xs text-muted-foreground">{describe(entry.detail)}</span>}
                </span>
              </li>
            ))}
          </ul>
          <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
