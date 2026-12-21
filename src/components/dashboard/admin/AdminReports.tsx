"use client";

import { ExternalLink, Flag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import ReasonDialog from "@/components/dashboard/ReasonDialog";
import { TableToolbar } from "@/components/dashboard/table";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ago, REPORT_REASONS } from "@/lib/community";
import type { Page } from "@/lib/listing";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

type Report = {
  _id: string;
  reporter: { name: string };
  targetType: "post" | "comment" | "user" | "listing" | "message" | "collection";
  reason: string;
  note: string;
  snapshot: { text: string; image: string | null; authorId: string | null; authorName: string | null; link: string; writerId?: string | null; writerName?: string | null };
  status: "open" | "actioned" | "dismissed";
  action: "hidden" | "banned" | "dismissed" | "restored" | null;
  createdAt: string;
  resolvedAt: string | null;
};

const TARGET: Record<Report["targetType"], string> = { post: "Post", comment: "Comment", user: "Profile", listing: "Work", message: "Message", collection: "Collection" };
const reasonLabel = (value: string) => REPORT_REASONS.find((item) => item.value === value)?.label ?? value;

export default function AdminReports() {
  const [status, setStatus] = useState("open");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApiData<Page<Report>>(`/reports?status=${status}&page=${page}&limit=10`);
  const [hiding, setHiding] = useState<Report | null>(null);
  const [banning, setBanning] = useState<Report | null>(null);
  const [dismissing, setDismissing] = useState<Report | null>(null);

  const resolve = async (report: Report, action: "hide" | "ban" | "dismiss", note?: string) => {
    try {
      await sendJson(`/reports/${report._id}`, "PATCH", { action, ...(note ? { note } : {}) });
      toast.success(action === "dismiss" ? "Report dismissed" : action === "hide" ? "The content is hidden" : "The account is banned");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  // a hide can be undone: the work, post, comment or collection comes back as it was
  const restore = async (report: Report) => {
    try {
      await sendJson(`/reports/${report._id}/restore`, "PATCH");
      toast.success("It is back on view");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="chip-row scroll-shade-x [--shade-base:var(--background)]" role="tablist" aria-label="Filter reports">
        {[
          ["open", "Open"],
          ["actioned", "Actioned"],
          ["dismissed", "Dismissed"],
          ["all", "All"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={cn("rounded-full border px-4 py-1.5 text-sm", status === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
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
        <EmptyState icon={Flag} title={status === "open" ? "No open reports" : "Nothing here"} text={status === "open" ? "When someone reports a post, comment, work or profile, it waits here for you." : "No reports with this status."} />
      ) : (
        <>
          <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="reports" hint={false} />
          <ul className="flex flex-col gap-4">
            {data.items.map((report) => (
              <li key={report._id} className="flex flex-col gap-4 border bg-card p-5 sm:flex-row">
                {report.snapshot.image && (
                  <span className="relative size-24 shrink-0 bg-mat">
                    <Image src={report.snapshot.image} alt="" fill sizes="96px" className="object-contain p-1" />
                  </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="muted">{TARGET[report.targetType]}</StatusBadge>
                    <StatusBadge tone={report.status === "open" ? "warning" : report.status === "actioned" ? "danger" : "muted"}>
                      {report.status === "open" ? reasonLabel(report.reason) : report.action === "hidden" ? "Hidden" : report.action === "restored" ? "Put back" : report.action === "banned" ? "Account banned" : "Dismissed"}
                    </StatusBadge>
                    <span className="text-xs text-muted-foreground">
                      Reported by {report.reporter.name} · {ago(report.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    By <span className="font-semibold text-foreground">{report.snapshot.authorName ?? "unknown"}</span>
                    {report.snapshot.writerName && (
                      <>
                        , written by <span className="font-semibold text-foreground">{report.snapshot.writerName}</span> for the studio
                      </>
                    )}
                  </p>
                  <p className="line-clamp-4 whitespace-pre-line text-[15px] leading-relaxed">{report.snapshot.text || "(no text)"}</p>
                  {report.note && <p className="rounded-lg bg-soft px-3 py-2 text-sm">Reporter&rsquo;s note: {report.note}</p>}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {report.targetType !== "message" && (
                      <Link href={report.snapshot.link} target="_blank" className="flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm hover:bg-soft">
                        Open <ExternalLink className="size-3.5" aria-hidden />
                      </Link>
                    )}
                    {report.action === "hidden" && report.targetType !== "message" && (
                      <button type="button" onClick={() => restore(report)} className="rounded-full border px-4 py-1.5 text-sm hover:bg-soft">
                        Put it back
                      </button>
                    )}
                    {report.status === "open" && (
                      <>
                        {report.targetType !== "user" && (
                          <button type="button" onClick={() => setHiding(report)} className="rounded-full border px-4 py-1.5 text-sm hover:bg-soft">
                            Hide content
                          </button>
                        )}
                        {report.snapshot.authorId && (
                          <button type="button" onClick={() => setBanning(report)} className="rounded-full border border-destructive/40 px-4 py-1.5 text-sm text-destructive hover:bg-destructive/5">
                            {report.snapshot.writerName ? `Ban ${report.snapshot.writerName}` : "Ban account"}
                          </button>
                        )}
                        <button type="button" onClick={() => setDismissing(report)} className="rounded-full px-4 py-1.5 text-sm text-muted-foreground hover:text-foreground">
                          Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {data && data.meta.totalPages > 1 && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />}

      <ConfirmDialog
        open={Boolean(dismissing)}
        title="Dismiss this report?"
        description="The content stays up and the report closes. Use this when nothing breaks the rules."
        confirmLabel="Dismiss the report"
        onClose={() => setDismissing(null)}
        onConfirm={() => dismissing && resolve(dismissing, "dismiss")}
      />
      <ReasonDialog
        open={Boolean(hiding)}
        title="Hide this content"
        description="It disappears for everyone except its author, who is told why. Other open reports about it are closed too."
        confirmLabel="Hide"
        onClose={() => setHiding(null)}
        onConfirm={async (reason) => {
          const target = hiding;
          if (!target) return;
          await resolve(target, "hide", reason);
          setHiding(null);
        }}
      />
      <AlertDialog open={Boolean(banning)} onOpenChange={(next) => !next && setBanning(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ban {banning?.snapshot.writerName ?? banning?.snapshot.authorName ?? "this account"}?</AlertDialogTitle>
            <AlertDialogDescription>
              {banning?.snapshot.writerName
                ? `${banning.snapshot.writerName} wrote it for ${banning.snapshot.authorName ?? "a studio"}. Only they are banned; the studio and the rest of its team carry on. You can reactivate the account later from Users.`
                : "Their posts, comments and works are hidden and they cannot sign in to act. You can reactivate the account later from Users."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep the account</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                const target = banning;
                if (target) resolve(target, "ban");
                setBanning(null);
              }}
            >
              Ban account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
