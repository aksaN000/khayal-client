import { Clock, Eye, ImagePlus, Palette, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, StatCard } from "@/components/dashboard/ui";
import type { Listing, Page } from "@/lib/listing";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Artist dashboard" };

async function count(status: string) {
  const page = await serverFetch<Page<Listing>>(`/listings/mine?status=${status}&limit=1`).catch(() => null);
  return page?.meta.total ?? 0;
}

export default async function SellerOverview() {
  const user = await currentUser("/dashboard/seller");
  const [live, pending, rejected, sold, popular] = await Promise.all([
    count("approved"),
    count("pending"),
    count("rejected"),
    count("sold"),
    serverFetch<Page<Listing>>("/listings/mine?sort=popular&limit=5").catch(() => null),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title={`Your studio, ${user.name.split(" ")[0]}`} description="Your works, what is waiting for review, and what collectors are looking at.">
        <Link href="/dashboard/seller/listings/create" className="flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground">
          <ImagePlus className="size-4" aria-hidden /> Add a work
        </Link>
      </PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Palette} label="Live works" value={String(live)} hint="Manage works" href="/dashboard/seller/listings?status=approved" />
        <StatCard icon={Clock} label="Waiting for review" value={String(pending)} hint="Usually within two days" href="/dashboard/seller/listings?status=pending" />
        <StatCard icon={XCircle} label="Need changes" value={String(rejected)} hint="See the reasons" href="/dashboard/seller/listings?status=rejected" />
        <StatCard icon={Eye} label="Collected" value={String(sold)} hint="Sold works" href="/dashboard/seller/listings?status=sold" />
      </div>
      <section className="border bg-card">
        <h2 className="border-b px-5 py-4 font-sans text-base font-semibold">Most viewed works</h2>
        <ul className="divide-y">
          {(popular?.items ?? []).map((work) => (
            <li key={work._id} className="flex items-center justify-between gap-4 px-5 py-3 text-[15px]">
              <Link href={`/listings/${work._id}`} className="truncate font-display text-lg italic hover:underline">
                {work.title}
              </Link>
              <span className="shrink-0 text-sm text-muted-foreground">{work.views} views</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
