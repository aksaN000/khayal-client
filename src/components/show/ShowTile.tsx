import Image from "next/image";
import { StatusBadge, type Tone } from "@/components/dashboard/ui";
import { formatLabel, type ShowSummary, showDates } from "@/lib/show";

const STATE_TONE = { "on-view": "success", upcoming: "info", past: "muted" } as const;

// Where a show stands: under review and drafts first, then its dates once it is public.
export function showBadge(show: ShowSummary): { tone: Tone; label: string } {
  if (show.status === "pending") return { tone: "warning", label: "Waiting for review" };
  if (show.status === "rejected") return { tone: "danger", label: "Sent back" };
  if (show.status === "draft") return { tone: "muted", label: "Draft" };
  return { tone: STATE_TONE[show.state], label: showDates(show) };
}

// A show in a dashboard list, with room for the actions that fit who is looking.
export default function ShowTile({ show, children }: { show: ShowSummary; children: React.ReactNode }) {
  const badge = showBadge(show);
  return (
    <article className="flex flex-col overflow-hidden border bg-card">
      <div className="relative aspect-[16/9] bg-mat">{show.cover && <Image src={show.cover.thumb ?? show.cover.url} alt="" fill sizes="400px" className="object-cover" />}</div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
          <span className="text-xs text-muted-foreground">
            {show.count} works · {formatLabel(show)}
          </span>
        </div>
        <h3 className="text-2xl leading-tight">{show.title}</h3>
        <p className="text-sm text-muted-foreground">Curated by {show.curator}</p>
        {show.status === "rejected" && show.reviewNote && <p className="rounded-lg bg-destructive/8 p-3 text-sm">“{show.reviewNote}”</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">{children}</div>
      </div>
    </article>
  );
}
