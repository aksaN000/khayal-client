"use client";

import { BadgeCheck, ExternalLink } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import ReasonDialog from "@/components/dashboard/ReasonDialog";
import { TableToolbar } from "@/components/dashboard/table";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import type { Page } from "@/lib/listing";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

type Application = {
  _id: string;
  applicant: { name: string; email: string; image: string | null };
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  authorshipProof: string[];
  portfolioUrl: string | null;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  createdAt: string;
};

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

export default function Applications() {
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">("pending");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApiData<Page<Application>>(`/seller-applications?status=${status}&page=${page}&limit=6`);
  const [rejecting, setRejecting] = useState<Application | null>(null);

  const decide = async (application: Application, decision: "approve" | "reject", reason?: string) => {
    try {
      await sendJson(`/seller-applications/${application._id}/review`, "PATCH", { decision, reason });
      toast.success(decision === "approve" ? `${application.businessName} is now a verified studio` : "The application was rejected and the applicant was told why");
      setRejecting(null);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        {(["pending", "approved", "rejected"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={cn("rounded-full border px-4 py-1.5 text-sm capitalize", status === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
          >
            {value === "pending" ? "Waiting" : value}
          </button>
        ))}
      </div>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-48 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        <EmptyState icon={BadgeCheck} title="Nothing to review" text={status === "pending" ? "There are no artist applications waiting right now." : "No applications with this status."} />
      ) : (
        <>
        <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="applications" hint={false} />
        <div className="grid gap-5 xl:grid-cols-2">
          {data.items.map((application) => (
            <article key={application._id} className="flex flex-col gap-4 border bg-card p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl">{application.businessName}</h3>
                  <p className="text-sm text-muted-foreground">
                    {application.applicant.name} · {application.applicant.email} · applied {day(application.createdAt)}
                  </p>
                </div>
                <StatusBadge tone={application.status === "approved" ? "success" : application.status === "rejected" ? "danger" : "warning"}>
                  {application.status === "pending" ? "Waiting" : application.status}
                </StatusBadge>
              </div>
              <p className="text-[15px] leading-relaxed text-muted-foreground">{application.businessDescription}</p>
              <div>
                <p className="mb-2 text-sm font-semibold">ID document and proof of work</p>
                <div className="flex flex-wrap gap-2">
                  {!application.nidOrDocument.startsWith("http") && (
                    <span className="flex size-20 flex-col items-center justify-center gap-1 border border-dashed bg-mat p-1 text-center text-[10px] leading-tight text-muted-foreground">
                      <span className="font-semibold text-foreground">ID</span>
                      {application.nidOrDocument}
                    </span>
                  )}
                  {[application.nidOrDocument, ...application.authorshipProof].filter((url) => url.startsWith("http")).map((url, index) => (
                    <a key={url + index} href={url} target="_blank" rel="noreferrer" className="relative size-20 bg-mat" aria-label={url === application.nidOrDocument ? "Open ID document" : `Open proof photo ${index + 1}`}>
                      <Image src={url} alt="" fill sizes="80px" className="object-cover" />
                      {index === 0 && url === application.nidOrDocument && <span className="absolute inset-x-0 bottom-0 bg-background/90 text-center text-[10px] font-semibold">ID</span>}
                    </a>
                  ))}
                </div>
              </div>
              {application.portfolioUrl && (
                <a href={application.portfolioUrl} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                  Portfolio <ExternalLink className="size-3.5" aria-hidden />
                </a>
              )}
              {application.rejectionReason && <p className="text-sm text-destructive">Reason given: {application.rejectionReason}</p>}
              {application.status === "pending" && (
                <div className="flex gap-2">
                  <Button className="rounded-full" onClick={() => decide(application, "approve")}>
                    Approve studio
                  </Button>
                  <Button variant="outline" className="rounded-full" onClick={() => setRejecting(application)}>
                    Reject
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
        </>
      )}
      {data && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />}

      <ReasonDialog
        open={Boolean(rejecting)}
        title={`Reject ${rejecting?.businessName ?? "this application"}?`}
        description="The applicant sees your reason and can apply again."
        confirmLabel="Reject application"
        onClose={() => setRejecting(null)}
        onConfirm={(reason) => decide(rejecting!, "reject", reason)}
      />
    </div>
  );
}
