import { BadgeCheck, Clock, Palette, ReceiptText, Users, WalletCards } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChartCard, DonutChart, HorizontalBars, MoneyAreaChart, MonthlyCountChart } from "@/components/dashboard/charts/charts";
import { PageTitle, StatCard } from "@/components/dashboard/ui";
import { taka } from "@/lib/listing";
import { fillMonths } from "@/lib/months";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Admin overview" };

type Overview = {
  users: { role: string; sellerStatus: string | null; n: number; banned: number }[];
  listingStatus: { status: string; n: number }[];
  pendingApplications: number;
  orders: { orders: number; paid: number; revenue: number; platformFee: number };
  monthlyListings: { month: string; n: number }[];
  monthlyOrders: { month: string; orders: number; revenue: number }[];
  topCategories: { name: string; slug: string; n: number; views: number }[];
};

const STATUS_LABEL: Record<string, string> = { approved: "Live", pending: "Waiting", rejected: "Needs changes", sold: "Sold", active: "Live" };

export default async function AdminOverview() {
  const data = await serverFetch<Overview>("/analytics/admin");
  const sum = (filter: (row: Overview["users"][number]) => boolean) => data.users.filter(filter).reduce((total, row) => total + row.n, 0);
  const listing = (status: string) => data.listingStatus.find((row) => row.status === status)?.n ?? 0;
  const totalUsers = sum(() => true);
  const artists = sum((row) => row.role === "seller" && row.sellerStatus === "approved");
  const waitingArtists = sum((row) => row.role === "seller" && row.sellerStatus === "pending");

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Platform overview" description="Everything below is calculated on the server from live data." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Users} label="People on Khayal" value={String(totalUsers)} hint={`${artists} verified artists`} href="/dashboard/admin/users" />
        <StatCard icon={BadgeCheck} label="Artist applications" value={String(data.pendingApplications)} hint={`${waitingArtists} artist accounts waiting`} href="/dashboard/admin/sellers" />
        <StatCard icon={Clock} label="Works waiting for review" value={String(listing("pending"))} hint="Review now" href="/dashboard/admin/listings?status=pending" />
        <StatCard icon={Palette} label="Live works" value={String(listing("approved"))} hint={`${listing("sold")} sold`} href="/dashboard/admin/listings" />
        <StatCard icon={ReceiptText} label="Orders" value={String(data.orders.orders)} hint={`${data.orders.paid} paid`} href="/dashboard/admin/orders" />
        <StatCard icon={WalletCards} label="Sales value" value={taka(data.orders.revenue)} hint={`Khayal fee ${taka(data.orders.platformFee)}`} href="/dashboard/admin/transactions" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Sales value by month" description="Paid and refunded orders, last 6 months">
          <MoneyAreaChart data={fillMonths(data.monthlyOrders, ["revenue"])} dataKey="revenue" label="Sales" />
        </ChartCard>
        <ChartCard title="New works by month" description="Works added by artists and studios, last 6 months">
          <MonthlyCountChart data={fillMonths(data.monthlyListings, ["n"])} dataKey="n" label="New works" />
        </ChartCard>
        <ChartCard title="Works by status">
          <DonutChart data={data.listingStatus.map((row) => ({ name: STATUS_LABEL[row.status] ?? row.status, value: row.n }))} />
        </ChartCard>
        <ChartCard title="Largest categories" description="Live and sold works per category">
          <HorizontalBars data={data.topCategories} dataKey="n" nameKey="name" label="Works" />
        </ChartCard>
      </div>

      <p className="text-sm text-muted-foreground">
        Sample studios and their prints make up the demo data. <Link href="/credits" className="text-primary hover:underline">See image credits</Link>.
      </p>
    </div>
  );
}
