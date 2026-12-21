import { Palette, ReceiptText, Users, WalletCards } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChartCard, DonutChart, HorizontalBars, TrendChart } from "@/components/dashboard/charts/charts";
import { PIE_COLORS } from "@/lib/chart-colors";
import { type ActivityEvent, ActivityFeed, AttentionList, KpiCard, type Metric, RANGE_LABEL, RangeTabs } from "@/components/dashboard/insights";
import { PageTitle } from "@/components/dashboard/ui";
import SiteModeCard from "@/components/dashboard/admin/SiteModeCard";
import type { SiteState } from "@/lib/site";
import { taka } from "@/lib/listing";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Admin overview" };

type Overview = {
  range: string;
  unit: string;
  kpis: { people: Metric; works: Metric; orders: Metric; revenue: Metric; fees: Metric };
  attention: { pendingWorks: number; oldestPendingSince: string | null; pendingApplications: number; newMessages: number; openReports: number; lateShipments: number; openProblems: number; failedRefunds: number };
  listingStatus: { status: string; n: number }[];
  topCategories: { name: string; slug: string; n: number; views: number }[];
  activity: ActivityEvent[];
};

const STATUS_LABEL: Record<string, string> = { approved: "Live", pending: "Waiting", rejected: "Needs changes", sold: "Sold", active: "Live", reserved: "Reserved" };

function waitingFor(since: string | null) {
  if (!since) return "";
  const days = Math.max(1, Math.round((Date.now() - new Date(since).getTime()) / 86400000));
  return ` The oldest has waited ${days} day${days === 1 ? "" : "s"}.`;
}

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range = "30d" } = await searchParams;
  const [data, site] = await Promise.all([
    serverFetch<Overview>(`/analytics/admin?range=${encodeURIComponent(range)}`),
    serverFetch<SiteState>("/site").catch((): SiteState => ({ mode: "demo", testPayments: true })),
  ]);
  const period = RANGE_LABEL[data.range];
  const { attention } = data;

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Platform overview" description={`Calculated on the server from live data, for the ${period}.`} stack>
        <Suspense>
          <RangeTabs />
        </Suspense>
      </PageTitle>

      <SiteModeCard site={site} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard icon={Users} label="People who joined" value={String(data.kpis.people.current)} metric={data.kpis.people} range={data.range} info={`New accounts of any role created in the ${period}.`} href="/dashboard/admin/users" />
        <KpiCard icon={Palette} label="Works added" value={String(data.kpis.works.current)} metric={data.kpis.works} range={data.range} info={`Works submitted by artists and studios in the ${period}, whatever their review status.`} href="/dashboard/admin/listings?status=" />
        <KpiCard icon={ReceiptText} label="Paid orders" value={String(data.kpis.orders.current)} metric={data.kpis.orders} range={data.range} info={`Orders paid in the ${period} and kept: ones refunded in full or cancelled are left out, the same as in the sales value.`} href="/dashboard/admin/orders" />
        <KpiCard
          icon={WalletCards}
          label="Sales value"
          value={taka(data.kpis.revenue.current)}
          metric={data.kpis.revenue}
          range={data.range}
          info={`What buyers paid in the ${period}, less refunds; orders waiting for a refund by hand are left out. Khayal's 12% fee on the prices: ${taka(Math.round(data.kpis.fees.current))}.`}
          href="/dashboard/admin/transactions"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <ChartCard title="Sales value" description={`Paid orders, ${period}`}>
            <TrendChart data={data.kpis.revenue.series} unit={data.unit} label="Sales value" money />
          </ChartCard>
          <ChartCard title="Works added" description={`New works sent for review, ${period}`}>
            <TrendChart data={data.kpis.works.series} unit={data.unit} label="Works added" bars />
          </ChartCard>
        </div>
        {/* what needs doing comes first on a phone, where this column would otherwise sit below every chart */}
        <div className="order-first flex min-w-0 flex-col gap-4 xl:order-none">
          <AttentionList
            items={[
              { count: attention.pendingWorks, title: "Works waiting for review", text: `Approve or reject them so artists are not left waiting.${waitingFor(attention.oldestPendingSince)}`, href: "/dashboard/admin/listings?status=pending" },
              { count: attention.pendingApplications, title: "Artist applications", text: "Check the ID and proof of work, then approve or reject.", href: "/dashboard/admin/sellers" },
              { count: attention.lateShipments, title: "Orders not shipped after 3 days", text: "Remind the studio, or cancel and refund after 5 days.", href: "/dashboard/admin/orders", tone: "urgent" },
              { count: attention.openProblems, title: "Problems to decide", text: "Buyers reported damage or a mismatch. Read both sides and decide on a refund.", href: "/dashboard/admin/orders?status=problem", tone: "urgent" },
              { count: attention.failedRefunds, title: "Refunds to finish", text: "Cancelled orders whose refund the payment provider did not confirm. Refund them by hand.", href: "/dashboard/admin/orders?status=cancelled&payment=paid", tone: "urgent" },
              { count: attention.openReports, title: "Open reports", text: "Content people flagged for a closer look.", href: "/dashboard/admin/reports", tone: "urgent" },
              { count: attention.newMessages, title: "Unread contact notes", text: "Questions sent through the contact page.", href: "/dashboard/admin/messages" },
            ]}
          />
          <ActivityFeed events={data.activity} />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Works by status" description="Every work on the platform right now">
          <DonutChart data={[...data.listingStatus].sort((a, b) => b.n - a.n).map((row) => ({ name: STATUS_LABEL[row.status] ?? row.status, value: row.n }))} legend={false} />
          {/* the small groups are slivers on the ring, so the exact numbers sit underneath */}
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 border-t pt-3 text-sm">
            {[...data.listingStatus].sort((a, b) => b.n - a.n).map((row, i) => (
              <li key={row.status} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} aria-hidden />
                  {STATUS_LABEL[row.status] ?? row.status}
                </span>
                <span className="text-muted-foreground">{row.n}</span>
              </li>
            ))}
          </ul>
        </ChartCard>
        <ChartCard title="Largest categories" description="Live and sold works per category, with total views">
          <HorizontalBars data={data.topCategories} dataKey="n" nameKey="name" label="Works" />
          {/* the same order as the bars, with the numbers the bars stand for */}
          <ul className="mt-4 flex flex-col gap-1 border-t pt-3 text-sm">
            {data.topCategories.map((category) => (
              <li key={category.slug} className="flex justify-between gap-3">
                <Link href={`/categories/${category.slug}`} className="truncate text-muted-foreground hover:text-foreground">
                  {category.name}
                </Link>
                <span className="shrink-0 tabular-nums">
                  {category.n} {category.n === 1 ? "work" : "works"} · {category.views.toLocaleString("en-IN")} views
                </span>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>
    </div>
  );
}
