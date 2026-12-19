"use client";

import { Check, Eye, Palette, Search, Star, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import FeaturedSetting from "@/components/dashboard/admin/FeaturedSetting";
import ReasonDialog from "@/components/dashboard/ReasonDialog";
import { DetailList, DetailSheet, downloadCsv, rowProps, SortHeader, TableToolbar } from "@/components/dashboard/table";
import { EmptyState, StatusBadge, type Tone } from "@/components/dashboard/ui";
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
import { CONDITION_LABEL, type Listing, type ListingStatus, type Page, SORT_OPTIONS, sizeLabel, taka, thumbOf, availabilityLabel, typeLabel } from "@/lib/listing";
import type { SiteState } from "@/lib/site";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const STATUS: Record<ListingStatus, { label: string; tone: Tone }> = {
  pending: { label: "Waiting", tone: "warning" },
  approved: { label: "Live", tone: "success" },
  active: { label: "Live", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  sold: { label: "Sold", tone: "muted" },
  reserved: { label: "Custom piece", tone: "info" },
};

const TABS = [
  { value: "pending", label: "Waiting for review" },
  { value: "approved", label: "Live" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
  { value: "", label: "All" },
];

// with the one-week setting, when a featured work leaves the home page
function featuredUntil(at: string) {
  const end = new Date(new Date(at).getTime() + 7 * 24 * 60 * 60 * 1000);
  const day = end.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return end.getTime() > Date.now() ? `Featured until ${day}` : `Featured week ended ${day}`;
}

export default function AdminWorks() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "pending";
  const page = Number(params.get("page") ?? "1") || 1;
  const sort = params.get("sort") ?? "newest";
  const search = params.get("search") ?? "";
  const [text, setText] = useState(search);
  const query = new URLSearchParams({ page: String(page), limit: "10", sort, ...(status ? { status } : {}), ...(search ? { search } : {}) });
  const { data, error, reload } = useApiData<Page<Listing>>(`/listings/admin/all?${query}`);
  const week = useApiData<{ work: Listing; chosen: boolean } | null>("/listings/week");
  const weekId = week.data?.chosen ? week.data.work._id : null;
  const site = useApiData<SiteState>("/site");
  const [featuredChoice, setFeaturedChoice] = useState<SiteState["featuredFor"] | null>(null);
  const featuredFor = featuredChoice ?? site.data?.featuredFor ?? "always";
  const [rejecting, setRejecting] = useState<Listing | null>(null);
  const [removing, setRemoving] = useState<Listing | null>(null);
  const [open, setOpen] = useState<Listing | null>(null);
  const day = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
  const exportRows = () =>
    data &&
    downloadCsv(
      `khayal-works-${status || "all"}-page-${page}.csv`,
      ["Title", "Studio", "Category", "Status", "Price (BDT)", "Views", "Featured", "Added"],
      data.items.map((w) => [w.title, w.seller.businessName ?? w.seller.name, w.category.name, STATUS[w.status].label, w.price, w.views, w.isFeatured ? "yes" : "no", w.createdAt.slice(0, 10)]),
    );

  const go = (next: Record<string, string>) => {
    const merged = new URLSearchParams({ status, sort, ...(search ? { search } : {}), ...next });
    if (!("page" in next)) merged.delete("page");
    for (const [key, value] of [...merged.entries()]) if (value === "") merged.delete(key);
    if (!merged.has("status")) merged.set("status", "");
    router.push(`${pathname}?${merged}`, { scroll: false });
  };

  const act = async (work: Listing, request: Promise<unknown>, message: string) => {
    try {
      await request;
      toast.success(message);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
    return work;
  };

  return (
    <div className="flex flex-col gap-5">
      {site.data && <FeaturedSetting value={featuredFor} onChange={setFeaturedChoice} />}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => go({ status: tab.value })}
            className={cn("rounded-full border px-4 py-1.5 text-sm", status === tab.value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <form
          role="search"
          className="relative"
          onSubmit={(event) => {
            event.preventDefault();
            go({ search: text.trim() });
          }}
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Search title, artist or studio"
            aria-label="Search works"
            className="h-11 w-72 max-w-full rounded-full border bg-card pl-10 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>
        <select
          value={sort}
          onChange={(event) => go({ sort: event.target.value })}
          aria-label="Sort works"
          className="h-11 rounded-full border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        <EmptyState icon={Palette} title={status === "pending" ? "Nothing waiting" : "No works found"} text={status === "pending" ? "Every work has been reviewed." : "Try another filter or search."} />
      ) : (
        <>
        <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="works" onExport={exportRows} />
        <div className="overflow-x-auto border bg-card">
          <table className="w-full min-w-[960px] text-left text-[15px]">
            <thead className="border-b text-sm text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Work</th>
                <th className="px-4 py-3 font-medium">Studio</th>
                <SortHeader label="Price" active={sort.startsWith("price")} direction={sort === "price-asc" ? "asc" : "desc"} onSort={() => go({ sort: sort === "price-desc" ? "price-asc" : "price-desc" })} />
                <SortHeader label="Views" active={sort === "popular"} direction="desc" onSort={() => go({ sort: "popular" })} />
                <SortHeader label="Added" active={sort === "newest"} direction="desc" onSort={() => go({ sort: "newest" })} />
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.items.map((work) => (
                <tr key={work._id} {...rowProps(() => setOpen(work))}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="relative size-14 shrink-0 bg-mat">
                        <Image src={thumbOf(work.images[0])} alt="" fill sizes="56px" className="object-contain p-1" />
                      </span>
                      <span className="min-w-0">
                        <span className="block max-w-[18rem] truncate font-display text-lg italic" title={work.title}>
                          {work.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {work.category.name}
                          {work._id === weekId ? " · work of the week" : work.isFeatured ? " · featured" : ""}
                        </span>
                        {work.categoryPending && <span className="mt-1 inline-block rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-medium text-primary">New category suggested</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{work.seller.businessName ?? work.seller.name}</td>
                  <td className="px-4 py-3">{taka(work.price)}</td>
                  <td className="px-4 py-3">{work.views.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 text-muted-foreground">{day(work.createdAt)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge tone={STATUS[work.status].tone}>{STATUS[work.status].label}</StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/listings/${work._id}`} aria-label={`View ${work.title}`} className="flex size-9 items-center justify-center rounded-full hover:bg-soft">
                        <Eye className="size-4" />
                      </Link>
                      {work.status === "pending" && (
                        <>
                          <button
                            type="button"
                            aria-label={`Approve ${work.title}`}
                            onClick={() => act(work, sendJson(`/listings/${work._id}/review`, "PATCH", { decision: "approve" }), "The work is now live")}
                            className="flex size-9 items-center justify-center rounded-full text-success hover:bg-success/10"
                          >
                            <Check className="size-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Reject ${work.title}`}
                            onClick={() => setRejecting(work)}
                            className="flex size-9 items-center justify-center rounded-full text-destructive hover:bg-destructive/10"
                          >
                            <X className="size-4" />
                          </button>
                        </>
                      )}
                      {work.status === "approved" && (
                        <button
                          type="button"
                          aria-label={work.isFeatured ? `Stop featuring ${work.title}` : `Feature ${work.title}`}
                          aria-pressed={work.isFeatured}
                          onClick={() =>
                            act(
                              work,
                              sendJson(`/listings/${work._id}/feature`, "PATCH", { isFeatured: !work.isFeatured }),
                              work.isFeatured ? "No longer featured" : "Featured on the home page",
                            )
                          }
                          className="flex size-9 items-center justify-center rounded-full hover:bg-soft"
                        >
                          <Star className={cn("size-4", work.isFeatured && "fill-primary text-primary")} />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${work.title}`}
                        onClick={() => setRemoving(work)}
                        className="flex size-9 items-center justify-center rounded-full text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
      {data && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={(p) => go({ page: String(p) })} />}


      <DetailSheet open={Boolean(open)} onOpenChange={(next) => !next && setOpen(null)} title={open?.title ?? ""} description={open ? `${open.seller.businessName ?? open.seller.name} · ${open.category.name}` : undefined}>
        {open && (
          <>
            <div className="relative aspect-[4/3] bg-mat">
              <Image src={open.images[0]?.url ?? ""} alt={open.title} fill sizes="480px" className="object-contain p-4" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={STATUS[open.status].tone}>{STATUS[open.status].label}</StatusBadge>
              {open._id === weekId ? (
                <StatusBadge tone="info">Work of the week</StatusBadge>
              ) : (
                open.isFeatured && <StatusBadge tone="info">{featuredFor === "week" && open.featuredAt ? featuredUntil(open.featuredAt) : "Featured on the home page"}</StatusBadge>
              )}
              <span className="text-sm text-muted-foreground">{open.images.length} photo{open.images.length === 1 ? "" : "s"}</span>
            </div>
            {open.rejectionReason && <p className="border border-destructive/40 bg-destructive/5 p-3 text-sm">Rejected: {open.rejectionReason}</p>}
            {open.categoryPending && (
              <p className="border border-primary/40 bg-primary/5 p-3 text-sm">
                The artist suggested a new category, <span className="font-semibold">{open.category.name}</span>. Approving this work also makes the category public. To rename it or move the work first, use{" "}
                <Link href="/dashboard/admin/categories" className="font-semibold text-primary hover:underline">
                  Categories
                </Link>
                .
              </p>
            )}
            <DetailList
              rows={[
                ["Price", taka(open.price)],
                ["Studio receives", taka(open.price * 0.88)],
                ["Delivery fee", taka(open.deliveryFee)],
                ["Type", typeLabel(open)],
                ["Availability", availabilityLabel(open)],
                ["Medium", open.medium],
                ["Size", sizeLabel(open)],
                ["Framed", open.framed ? "Yes" : "No"],
                ["Condition", CONDITION_LABEL[open.condition]],
                ["Ships from", open.location],
                ["Views", open.views.toLocaleString("en-IN")],
                ["Added", day(open.createdAt)],
                ["Last changed", day(open.updatedAt)],
              ]}
            />
            {open.original && (
              <p className="text-sm text-muted-foreground">
                After an original by <span className="text-foreground">{open.original.artist}</span>, {open.original.date}, held by the {open.original.holder} ({open.original.license}).
              </p>
            )}
            <p className="text-sm leading-relaxed text-muted-foreground">{open.description}</p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/listings/${open._id}`} className="rounded-full border px-4 py-2 text-sm hover:bg-soft">
                Open public page
              </Link>
              {open.status === "pending" && (
                <>
                  <button
                    type="button"
                    className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                    onClick={async () => {
                      await act(open, sendJson(`/listings/${open._id}/review`, "PATCH", { decision: "approve" }), "The work is now live");
                      setOpen(null);
                    }}
                  >
                    Approve
                  </button>
                  <button type="button" className="rounded-full border border-destructive/40 px-4 py-2 text-sm text-destructive" onClick={() => { setRejecting(open); setOpen(null); }}>
                    Reject with a reason
                  </button>
                </>
              )}
              {open.status === "approved" && (
                <button
                  type="button"
                  className="rounded-full border px-4 py-2 text-sm hover:bg-soft"
                  onClick={async () => {
                    await act(open, sendJson(`/listings/${open._id}/feature`, "PATCH", { isFeatured: !open.isFeatured }), open.isFeatured ? "No longer featured" : "Featured on the home page");
                    setOpen(null);
                  }}
                >
                  {open.isFeatured ? "Stop featuring" : "Feature on home page"}
                </button>
              )}
              {open.status === "approved" && open._id !== weekId && (
                <button
                  type="button"
                  className="rounded-full border px-4 py-2 text-sm hover:bg-soft"
                  onClick={async () => {
                    await act(open, sendJson(`/listings/${open._id}/week`, "PATCH"), "This is now the work of the week on the home page");
                    week.reload();
                    setOpen(null);
                  }}
                >
                  Make work of the week
                </button>
              )}
            </div>
          </>
        )}
      </DetailSheet>

      <ReasonDialog
        open={Boolean(rejecting)}
        title={`Reject "${rejecting?.title ?? ""}"?`}
        description="The artist sees your reason and can fix the work and send it again."
        confirmLabel="Reject work"
        onClose={() => setRejecting(null)}
        onConfirm={async (reason) => {
          const target = rejecting;
          if (!target) return;
          await act(target, sendJson(`/listings/${target._id}/review`, "PATCH", { decision: "reject", reason }), "The work was rejected and the artist was told why");
          setRejecting(null);
        }}
      />
      <AlertDialog open={Boolean(removing)} onOpenChange={(open) => !open && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove &ldquo;{removing?.title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>Use this for works that break the rules. It disappears from Khayal; any order history is kept.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                const target = removing;
                if (target) await act(target, sendJson(`/listings/${target._id}`, "DELETE"), "The work was removed");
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
