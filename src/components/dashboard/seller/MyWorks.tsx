"use client";

import { Eye, ImagePlus, Palette, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { workspaceBase } from "@/lib/workspace";
import { useState } from "react";
import { toast } from "sonner";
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
import { CONDITION_LABEL, type Listing, type ListingStatus, type Page, sizeLabel, taka, thumbOf, availabilityLabel, typeLabel } from "@/lib/listing";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const STATUS: Record<ListingStatus, { label: string; tone: Tone }> = {
  pending: { label: "Waiting for review", tone: "warning" },
  approved: { label: "Live", tone: "success" },
  active: { label: "Live", tone: "success" },
  rejected: { label: "Needs changes", tone: "danger" },
  sold: { label: "Sold", tone: "muted" },
  reserved: { label: "Custom piece, offered", tone: "info" },
};

const TABS = [
  { value: "", label: "All" },
  { value: "approved", label: "Live" },
  { value: "pending", label: "Waiting" },
  { value: "rejected", label: "Needs changes" },
  { value: "sold", label: "Sold" },
];

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

export default function MyWorks() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const base = workspaceBase(pathname);
  const status = params.get("status") ?? "";
  const page = Number(params.get("page") ?? "1") || 1;
  const sort = params.get("sort") ?? "newest";
  const query = new URLSearchParams({ limit: "10", page: String(page), sort, ...(status ? { status } : {}) });
  const { data, error, reload } = useApiData<Page<Listing>>(`/listings/mine?${query}`);
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const [open, setOpen] = useState<Listing | null>(null);

  const go = (next: Record<string, string>) => {
    const search = new URLSearchParams({ ...(status ? { status } : {}), ...(sort !== "newest" ? { sort } : {}), ...next });
    for (const [key, value] of [...search.entries()]) if (!value) search.delete(key);
    router.push(`${pathname}?${search}`, { scroll: false });
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await sendJson(`/listings/${deleting._id}`, "DELETE");
      toast.success("The work was deleted");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(null);
    }
  };

  const exportRows = () =>
    data &&
    downloadCsv(
      `khayal-my-works-page-${page}.csv`,
      ["Title", "Category", "Status", "Price", "You receive", "Views", "Added"],
      data.items.map((w) => [w.title, w.category.name, STATUS[w.status].label, w.price, Math.round(w.price * 0.88), w.views, w.createdAt.slice(0, 10)]),
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="chip-row scroll-shade-x [--shade-base:var(--background)]" role="tablist" aria-label="Filter works">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => go({ status: tab.value, page: "" })}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              status === tab.value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? (
        <p className="border border-destructive/40 p-6 text-destructive">{error}</p>
      ) : !data ? (
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-20 animate-pulse bg-soft" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState icon={Palette} title={status ? "Nothing here" : "No works yet"} text={status ? "No works with this status." : "Add your first work. Our team reviews it, usually within two days."}>
          <Link href={`${base}/listings/create`} className="flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground">
            <ImagePlus className="size-4" aria-hidden /> Add a work
          </Link>
        </EmptyState>
      ) : (
        <>
        <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="works" onExport={exportRows} />
        {/* on a phone each work is a card, so its status and price are always in view */}
        <ul className="flex flex-col divide-y border bg-card sm:hidden">
          {data.items.map((work) => (
            <li key={work._id}>
              <button type="button" onClick={() => setOpen(work)} className="flex w-full gap-3 p-3 text-left hover:bg-soft/60">
                <span className="relative size-16 shrink-0 bg-mat">
                  <Image src={thumbOf(work.images[0])} alt="" fill sizes="64px" className="object-contain p-1" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate font-display text-lg italic leading-tight">{work.title}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {work.category.name}
                    {work.kind === "print" ? ` · ${availabilityLabel(work)}` : ""}
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-sm font-medium">{taka(work.price)}</span>
                    <StatusBadge tone={STATUS[work.status].tone}>{STATUS[work.status].label}</StatusBadge>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="scroll-shade-x hidden overflow-x-auto border bg-card sm:block">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <thead className="border-b text-sm text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Work</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <SortHeader label="Price" active={sort.startsWith("price")} direction={sort === "price-asc" ? "asc" : "desc"} onSort={() => go({ sort: sort === "price-desc" ? "price-asc" : "price-desc", page: "" })} />
                <SortHeader label="Views" active={sort === "popular"} direction="desc" onSort={() => go({ sort: "popular", page: "" })} />
                <SortHeader label="Added" active={sort === "newest"} direction="desc" onSort={() => go({ sort: "newest", page: "" })} />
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
                        <span className="block max-w-[18rem] truncate font-display text-lg italic xl:max-w-[26rem]" title={work.title}>{work.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {work.category.name}
                          {work.kind === "print" ? ` · ${availabilityLabel(work)}` : ""}
                        </span>
                        {work.status === "rejected" && work.rejectionReason && (
                          <span className="mt-1 block max-w-sm text-xs text-destructive">Reason: {work.rejectionReason}</span>
                        )}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge tone={STATUS[work.status].tone}>{STATUS[work.status].label}</StatusBadge>
                  </td>
                  <td className="px-4 py-3">{taka(work.price)}</td>
                  <td className="px-4 py-3">{work.views}</td>
                  <td className="px-4 py-3 text-muted-foreground">{day(work.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/listings/${work._id}`} aria-label={`View ${work.title}`} className="flex size-9 items-center justify-center rounded-full hover:bg-soft">
                        <Eye className="size-4" />
                      </Link>
                      {work.status !== "sold" && (
                        <Link
                          href={`${base}/listings/${work._id}/edit`}
                          aria-label={`Edit ${work.title}`}
                          className="flex size-9 items-center justify-center rounded-full hover:bg-soft"
                        >
                          <Pencil className="size-4" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleting(work)}
                        aria-label={`Delete ${work.title}`}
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

      <DetailSheet open={Boolean(open)} onOpenChange={(next) => !next && setOpen(null)} title={open?.title ?? ""} description={open ? open.category.name : undefined}>
        {open && (
          <>
            <div className="relative aspect-[4/3] bg-mat">
              <Image src={open.images[0]?.url ?? ""} alt={open.title} fill sizes="480px" className="object-contain p-4" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={STATUS[open.status].tone}>{STATUS[open.status].label}</StatusBadge>
              {open.featuredNow && <StatusBadge tone="info">Featured on the home page</StatusBadge>}
              <span className="text-sm text-muted-foreground">{open.images.length} photo{open.images.length === 1 ? "" : "s"}</span>
            </div>
            {open.status === "pending" && <p className="border bg-soft p-3 text-sm">Our team reviews new and edited works, usually within two days. You will see the result here.</p>}
            {open.rejectionReason && open.status === "rejected" && (
              <p className="border border-destructive/40 bg-destructive/5 p-3 text-sm">What to change: {open.rejectionReason}. Edit the work and it goes back for review.</p>
            )}
            <DetailList
              rows={[
                ["Price", taka(open.price)],
                ["You receive, before delivery", taka(open.price * 0.88)],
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
            <p className="text-sm leading-relaxed text-muted-foreground">{open.description}</p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/listings/${open._id}`} className="rounded-full border px-4 py-2 text-sm hover:bg-soft">
                Open public page
              </Link>
              {open.status !== "sold" && (
                <Link href={`${base}/listings/${open._id}/edit`} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                  Edit
                </Link>
              )}
              <button type="button" className="rounded-full border border-destructive/40 px-4 py-2 text-sm text-destructive" onClick={() => { setDeleting(open); setOpen(null); }}>
                Delete
              </button>
            </div>
          </>
        )}
      </DetailSheet>

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{deleting?.title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              The work disappears from Khayal. Any order history for it is kept. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={remove} className="bg-destructive text-white hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
