"use client";

import { Search, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ReasonDialog from "@/components/dashboard/ReasonDialog";
import { TableToolbar } from "@/components/dashboard/table";
import { EmptyState } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import ReviewCard from "@/components/reviews/ReviewCard";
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
import type { Page } from "@/lib/listing";
import type { Review } from "@/lib/order";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export default function AdminReviews() {
  const [visibility, setVisibility] = useState("all");
  const [rating, setRating] = useState("");
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [hiding, setHiding] = useState<Review | null>(null);
  const [removing, setRemoving] = useState<Review | null>(null);
  const query = new URLSearchParams({ page: String(page), limit: "12", visibility, ...(rating ? { rating } : {}), ...(search ? { search } : {}) });
  const { data, error, reload } = useApiData<Page<Review>>(`/reviews?${query}`);

  const act = async (request: Promise<unknown>, message: string) => {
    try {
      await request;
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="chip-row scroll-shade-x [--shade-base:var(--background)]" role="tablist" aria-label="Filter by visibility">
          {[
            ["all", "All"],
            ["visible", "Visible"],
            ["hidden", "Hidden"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={visibility === value}
              onClick={() => {
                setVisibility(value);
                setPage(1);
              }}
              className={cn("rounded-full border px-4 py-1.5 text-sm", visibility === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
            >
              {label}
            </button>
          ))}
        </div>
        <select
          aria-label="Rating"
          value={rating}
          onChange={(event) => {
            setRating(event.target.value);
            setPage(1);
          }}
          className="h-10 rounded-full border bg-background px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Any rating</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} star{value === 1 ? "" : "s"}
            </option>
          ))}
        </select>
        <form
          className="relative w-full max-w-sm"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(term.trim());
            setPage(1);
          }}
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Reviewer, work or words in the review"
            aria-label="Search reviews"
            className="h-10 w-full rounded-full border bg-background pl-11 pr-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>
      </div>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        <EmptyState icon={Star} title="No reviews" text="Buyers can review a studio once their work is delivered." />
      ) : (
        <>
          <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="reviews" hint={false} />
          <div className="grid gap-4 lg:grid-cols-2">
            {data.items.map((review) => (
              <ReviewCard
                key={review._id}
                review={review}
                footer={
                  <div className="flex flex-wrap gap-2 border-t pt-3">
                    {review.isHidden ? (
                      <button type="button" onClick={() => act(sendJson(`/reviews/${review._id}/visibility`, "PATCH", { isHidden: false }), "The review is visible again")} className="rounded-full border px-4 py-1.5 text-sm hover:bg-soft">
                        Show again
                      </button>
                    ) : (
                      <button type="button" onClick={() => setHiding(review)} className="rounded-full border px-4 py-1.5 text-sm hover:bg-soft">
                        Hide
                      </button>
                    )}
                    <button type="button" onClick={() => setRemoving(review)} className="rounded-full border border-destructive/40 px-4 py-1.5 text-sm text-destructive hover:bg-destructive/5">
                      Remove
                    </button>
                  </div>
                }
              />
            ))}
          </div>
        </>
      )}
      {data && data.meta.totalPages > 1 && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />}

      <ReasonDialog
        open={Boolean(hiding)}
        title="Hide this review"
        description="It disappears from the studio page and its rating no longer counts. The reviewer sees your reason."
        confirmLabel="Hide review"
        onClose={() => setHiding(null)}
        onConfirm={async (reason) => {
          const target = hiding;
          if (!target) return;
          await act(sendJson(`/reviews/${target._id}/visibility`, "PATCH", { isHidden: true, reason }), "The review is hidden from the public");
          setHiding(null);
        }}
      />
      <AlertDialog open={Boolean(removing)} onOpenChange={(next) => !next && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this review for good?</AlertDialogTitle>
            <AlertDialogDescription>Use this for fake or abusive reviews. Hiding is usually enough. The buyer cannot review this order again.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                const target = removing;
                if (target) act(sendJson(`/reviews/${target._id}`, "DELETE"), "The review was removed");
                setRemoving(null);
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
