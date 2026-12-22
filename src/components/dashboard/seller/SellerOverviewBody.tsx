import { CircleCheck, Circle, ImagePlus, Palette, ReceiptText, Star, WalletCards } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ChartCard, TrendChart } from "@/components/dashboard/charts/charts";
import { type ActivityEvent, ActivityFeed, AttentionList, InfoTip, KpiCard, type Metric, RANGE_LABEL, RangeTabs } from "@/components/dashboard/insights";
import { PageTitle } from "@/components/dashboard/ui";
import { type ListingImage, taka, thumbOf } from "@/lib/listing";
import { serverFetch } from "@/lib/server-api";
import type { StudioPermission } from "@/lib/studio";
import { actAsHeader, sellerHref } from "@/lib/workspace";

type Overview = {
  range: string;
  unit: string;
  kpis: { orders: Metric; earnings: Metric; works: Metric };
  totals: { views: number; sold: number; liveValue: number; live: number };
  attention: { toShip: number; rejected: number; problems: number; pending: number };
  topWorks: { _id: string; title: string; views: number; price: number; status: string; images: ListingImage[] }[];
  ratings: { count: number; average: number | null; breakdown: { rating: number; n: number }[] };
  checklist: { key: string; label: string; done: boolean; href: string }[];
  activity: ActivityEvent[];
};

// rights: a studio member's rights there; an artist's own shop passes none and has them all
export default async function SellerOverviewBody({ range, base, title, studioId, rights }: { range: string; base: string; title: string; studioId?: string; rights?: StudioPermission[] }) {
  const to = (href: string) => sellerHref(href, base);
  const may = (right: StudioPermission) => !rights || rights.includes(right);
  const data = await serverFetch<Overview>(`/analytics/seller?range=${encodeURIComponent(range)}`, studioId ? { headers: actAsHeader(studioId) } : {});
  const period = RANGE_LABEL[data.range];
  const done = data.checklist.filter((item) => item.done).length;
  const percent = Math.round((done / data.checklist.length) * 100);
  const conversion = data.totals.views ? (data.totals.sold / data.totals.views) * 100 : 0;
  const maxViews = Math.max(1, ...data.topWorks.map((work) => work.views));

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title={title} description={`Sales, views and reviews for the ${period}.`} stack>
        <div className="flex flex-wrap items-center gap-3">
          <Suspense>
            <RangeTabs />
          </Suspense>
          {may("works") && (
            <Link href={to("/dashboard/seller/listings/create")} className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground">
              <ImagePlus className="size-4" aria-hidden /> Add a work
            </Link>
          )}
        </div>
      </PageTitle>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard icon={ReceiptText} label="Paid orders" value={String(data.kpis.orders.current)} metric={data.kpis.orders} range={data.range} info={`Orders for your works whose payment was confirmed in the ${period}.`} href={to("/dashboard/seller/sales")} />
        <KpiCard
          icon={WalletCards}
          label="Earnings"
          value={taka(Math.round(data.kpis.earnings.current))}
          metric={data.kpis.earnings}
          range={data.range}
          info={`What you receive from orders paid in the ${period} once they are shipped or delivered: the price less Khayal's 12% fee, plus the delivery fee, less any refund.`}
          href={to("/dashboard/seller/sales")}
        />
        <KpiCard icon={Palette} label="Works added" value={String(data.kpis.works.current)} metric={data.kpis.works} range={data.range} info={`Works you sent for review in the ${period}.`} href={may("works") ? to("/dashboard/seller/listings") : undefined} />
        <div className="flex flex-col gap-3 border bg-card p-4 sm:p-5">
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            Views and sales, all time <InfoTip text="Every view of your live and sold works since they were added, and how many were collected. The range above does not change this card." />
          </span>
          <p className="font-display text-2xl leading-none sm:text-4xl">{data.totals.views.toLocaleString("en-IN")}</p>
          <p className="text-xs text-muted-foreground">
            {data.totals.sold} {data.totals.sold === 1 ? "work" : "works"} collected
            <span className="max-sm:hidden"> · {conversion.toFixed(2)}% of views became sales · {data.totals.live} live works worth {taka(data.totals.liveValue)}</span>
          </p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <ChartCard title="Earnings" description={`After the Khayal fee, ${period}`}>
            <TrendChart data={data.kpis.earnings.series} unit={data.unit} label="Earnings" money />
          </ChartCard>
          <section className="border bg-card">
            <h2 className="flex items-center justify-between border-b px-5 py-4 font-sans text-base font-semibold">
              Most viewed works
              {may("works") && (
                <Link href={to("/dashboard/seller/listings")} className="text-sm font-semibold text-primary hover:underline">
                  All works
                </Link>
              )}
            </h2>
            <ul className="divide-y">
              {data.topWorks.map((work) => (
                <li key={work._id} className="flex items-center gap-4 px-5 py-3">
                  <span className="relative size-12 shrink-0 bg-mat">
                    <Image src={thumbOf(work.images[0])} alt="" fill sizes="48px" className="object-contain p-1" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <Link href={`/listings/${work._id}`} className="block truncate font-display text-lg italic hover:underline">
                      {work.title}
                    </Link>
                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-soft" aria-hidden>
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${(work.views / maxViews) * 100}%` }} />
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-sm">
                    <span className="block font-medium">{work.views.toLocaleString("en-IN")} views</span>
                    <span className="block text-muted-foreground">{work.status === "sold" ? "All collected" : taka(work.price)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* what needs doing comes first on a phone, where this column would otherwise sit below every chart */}
        <div className="order-first flex min-w-0 flex-col gap-4 xl:order-none">
          <AttentionList
            items={[
              { count: data.attention.problems, title: "Problems to reply to", text: "A buyer reported a problem. Reply with what happened and what you offer.", href: to("/dashboard/seller/sales?status=problem"), tone: "urgent" as const },
              { count: data.attention.toShip, title: "Orders to ship", text: "Pack the work, photograph the parcel and mark it shipped within 5 days.", href: to("/dashboard/seller/sales"), tone: "urgent" as const },
              { count: data.attention.rejected, title: "Works that need changes", text: "Read our note, fix the work and send it again.", href: to("/dashboard/seller/listings?status=rejected") },
              { count: data.attention.pending, title: "Works waiting for review", text: "Nothing to do. We usually review within two days.", href: to("/dashboard/seller/listings?status=pending") },
            ].filter((item) => may("works") || !item.href.includes("/listings"))}
          />

          <section className="border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-sans text-base font-semibold">{studioId ? "Studio profile" : "Shop profile"}</h2>
              <span className="text-sm text-muted-foreground">{percent}% complete</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completeness">
              <div className="h-full rounded-full bg-success" style={{ width: `${percent}%` }} />
            </div>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {data.checklist.map((item) => (
                <li key={item.key}>
                  {/* a step that leads to a page the role cannot open is listed without a link */}
                  {may(item.href.includes("/listings") ? "works" : "settings") ? (
                    <Link href={to(item.href)} className="flex items-center gap-2.5 hover:underline">
                      {item.done ? <CircleCheck className="size-4 text-success" aria-hidden /> : <Circle className="size-4 text-muted-foreground" aria-hidden />}
                      <span className={item.done ? "text-muted-foreground line-through" : ""}>{item.label}</span>
                    </Link>
                  ) : (
                    <span className="flex items-center gap-2.5">
                      {item.done ? <CircleCheck className="size-4 text-success" aria-hidden /> : <Circle className="size-4 text-muted-foreground" aria-hidden />}
                      <span className={item.done ? "text-muted-foreground line-through" : ""}>{item.label}</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="border bg-card p-5">
            <h2 className="flex items-center justify-between font-sans text-base font-semibold">
              Reviews
              <span className="flex items-center gap-1 text-sm font-normal">
                <Star className="size-4 fill-primary text-primary" aria-hidden />
                {data.ratings.average ? `${data.ratings.average.toFixed(1)} from ${data.ratings.count}` : "No reviews yet"}
              </span>
            </h2>
            <ul className="mt-4 flex flex-col gap-1.5 text-sm">
              {data.ratings.breakdown.map((row) => (
                <li key={row.rating} className="flex items-center gap-3">
                  <span className="w-12 shrink-0 text-muted-foreground">{row.rating} star</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-soft">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${data.ratings.count ? (row.n / data.ratings.count) * 100 : 0}%` }} />
                  </span>
                  <span className="w-6 shrink-0 text-right">{row.n}</span>
                </li>
              ))}
            </ul>
          </section>

          <ActivityFeed events={data.activity.map((event) => ({ ...event, href: to(event.href) }))} />
        </div>
      </div>
    </div>
  );
}
