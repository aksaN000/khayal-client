import { BadgeCheck, Brush, Circle, CircleCheck, Compass, Heart, ReceiptText, Star, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ChartCard, DonutChart, PIE_COLORS, TrendChart } from "@/components/dashboard/charts/charts";
import { AttentionList, InfoTip, KpiCard, type Metric } from "@/components/dashboard/insights";
import { PageTitle, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { type Listing, taka, thumbOf } from "@/lib/listing";
import { ORDER_STATUS, type OrderStatus } from "@/lib/order";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Dashboard" };

type Overview = {
  orders: { total: number; inProgress: number; toConfirm: number; delivered: number };
  spend: Metric;
  reviews: number;
  saved: { count: number; value: number; available: number; gone: number; studios: number };
  taste: { name: string; n: number }[];
  recentOrders: { _id: string; listing?: { title: string }; amount: number; status: string; createdAt: string }[];
  application: { type?: "verify" | "shop"; businessName: string | null; status: "pending" | "approved" | "rejected"; rejectionReason: string | null; createdAt: string } | null;
  journey: { key: string; label: string; done: boolean; href: string }[];
};

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

function ArtistCard({ application, verified, makesArt, userId }: { application: Overview["application"]; verified: boolean; makesArt: boolean; userId: string }) {
  const what = application?.type === "verify" ? "verification request" : "shop application";
  if (application?.status === "pending") {
    return (
      <section className="border bg-card p-5">
        <h2 className="flex items-center justify-between font-sans text-base font-semibold">
          Your {what} <StatusBadge tone="warning">Under review</StatusBadge>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We received it on {day(application.createdAt)}. Our team checks every request by hand, usually within two days.
        </p>
      </section>
    );
  }
  if (application?.status === "rejected") {
    return (
      <section className="border bg-card p-5">
        <h2 className="flex items-center justify-between font-sans text-base font-semibold">
          Your {what} <StatusBadge tone="danger">Needs changes</StatusBadge>
        </h2>
        {application.rejectionReason && <p className="mt-3 border border-destructive/30 bg-destructive/5 p-3 text-sm">{application.rejectionReason}</p>}
        <Link href="/dashboard/user/become-seller" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
          Update and apply again
        </Link>
      </section>
    );
  }
  if (verified) {
    return (
      <section className="border bg-card p-5">
        <h2 className="flex items-center gap-2 font-sans text-base font-semibold">
          <BadgeCheck className="size-4 text-primary" aria-hidden /> You are a verified artist
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The tick shows on your profile and posts. Open a shop any time if you want to offer work.</p>
        <div className="mt-3 flex gap-4 text-sm font-semibold">
          <Link href={`/people/${userId}`} className="text-primary hover:underline">
            My profile
          </Link>
          <Link href="/dashboard/user/become-seller" className="text-primary hover:underline">
            Open a shop
          </Link>
        </div>
      </section>
    );
  }
  return (
    <section className="border bg-card p-5">
      <h2 className="flex items-center gap-2 font-sans text-base font-semibold">
        <Brush className="size-4 text-primary" aria-hidden /> {makesArt ? "Get the verified tick" : "Do you make art?"}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {makesArt
          ? "Get verified for a tick that shows your work is your own. Open a shop as well only if you want to sell."
          : "Switch on \u201cI make art\u201d in your profile to share your work. After that you can get verified, and open a shop only if you want to sell."}
      </p>
      <Link href={makesArt ? "/dashboard/user/become-seller" : "/dashboard/user/profile"} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
        {makesArt ? "Get verified" : "Switch on \u201cI make art\u201d"}
      </Link>
    </section>
  );
}

export default async function UserOverview() {
  const [user, data, saved] = await Promise.all([
    currentUser("/dashboard/user"),
    serverFetch<Overview>("/analytics/me"),
    serverFetch<Listing[]>("/wishlist").catch(() => [] as Listing[]),
  ]);
  const first = user.name.split(" ")[0];
  const done = data.journey.filter((step) => step.done).length;
  const percent = Math.round((done / data.journey.length) * 100);
  const tasteTotal = data.taste.reduce((sum, row) => sum + row.n, 0);

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title={`Welcome, ${first}`} description="Your orders, the works you saved and the kind of art you keep coming back to.">
        <Link href="/listings" className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground">
          <Compass className="size-4" aria-hidden /> Explore art
        </Link>
      </PageTitle>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ReceiptText}
          label="Orders placed"
          value={String(data.orders.total)}
          hint={data.orders.inProgress ? `${data.orders.inProgress} on the way` : "See all orders"}
          href="/dashboard/user/orders"
        />
        <KpiCard
          icon={Wallet}
          label="Spent on art"
          value={taka(data.spend.current)}
          metric={data.spend}
          range="12m"
          info="Paid orders in the last 12 months. Refunded orders are not counted."
          href="/dashboard/user/orders"
        />
        <StatCard
          icon={Heart}
          label="Saved works"
          value={String(data.saved.count)}
          hint={data.saved.studios ? `From ${data.saved.studios} studio${data.saved.studios === 1 ? "" : "s"}` : "Open your wishlist"}
          href="/dashboard/user/wishlist"
        />
        <StatCard icon={Star} label="Reviews written" value={String(data.reviews)} hint="See your reviews" href="/dashboard/user/reviews" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Your spending" description="Paid orders by month, last 12 months">
              <TrendChart data={data.spend.series} unit="month" label="Spent" money bars />
            </ChartCard>
            <ChartCard title="Your taste" description="Categories of the works you saved">
              {data.taste.length === 0 ? (
                <p className="flex h-[220px] items-center justify-center px-6 text-center text-sm text-muted-foreground">Save a few works and your favourite kinds of art will show here.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  <DonutChart data={data.taste.slice(0, 5).map((row) => ({ name: row.name, value: row.n }))} legend={false} compact />
                  <ul className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                    {data.taste.slice(0, 5).map((row, i) => (
                      <li key={row.name} className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="size-2.5 shrink-0 rounded-full" style={{ background: PIE_COLORS[i] }} aria-hidden />
                          <span className="truncate">{row.name}</span>
                        </span>
                        <span className="shrink-0 text-muted-foreground">{Math.round((row.n / tasteTotal) * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </ChartCard>
          </div>

          <Panel
            title="Recently saved"
            action={
              <Link href="/dashboard/user/wishlist" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Wishlist
              </Link>
            }
          >
            {saved.length === 0 ? (
              <p className="p-8 text-center text-muted-foreground">
                Nothing saved yet. Tap Save on any work you love and it will wait for you here.{" "}
                <Link href="/listings" className="font-semibold text-primary hover:underline">
                  Explore the collection
                </Link>
              </p>
            ) : (
              <>
                <p className="flex flex-wrap items-center gap-1.5 border-b px-5 py-3 text-sm text-muted-foreground">
                  {data.saved.available} still available, together {taka(data.saved.value)}
                  {data.saved.gone > 0 && `; ${data.saved.gone} found a home with someone else`}
                  <InfoTip text="Prices of saved works that are still available. Works that sold stay in your wishlist so you can find the studio again." />
                </p>
                <ul className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 2xl:grid-cols-4">
                  {saved.slice(0, 8).map((work) => (
                    <li key={work._id}>
                      <Link href={`/listings/${work._id}`} className="group block">
                        <span className="relative block aspect-square bg-mat">
                          <Image src={thumbOf(work.images[0])} alt={work.title} fill sizes="200px" className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]" />
                          {work.status === "sold" && <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs">Sold</span>}
                        </span>
                        <span className="mt-2 block truncate font-display text-[17px] italic group-hover:text-primary">{work.title}</span>
                        <span className="flex justify-between gap-2 text-xs text-muted-foreground">
                          <span className="truncate">{work.category.name}</span>
                          <span className="shrink-0 text-foreground">{taka(work.price)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <AttentionList
            items={[
              { count: data.orders.toConfirm, title: "Confirm a delivery", text: "Your parcel was shipped. Confirm when it arrives so the studio is paid.", href: "/dashboard/user/orders", tone: "urgent" },
              { count: data.saved.gone, title: "Saved works that sold", text: "Visit the studio to see similar pieces.", href: "/dashboard/user/wishlist" },
            ]}
          />

          <ArtistCard application={data.application} verified={user.artistVerified} makesArt={user.makesArt} userId={user.id} />

          <section className="border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-sans text-base font-semibold">Getting started</h2>
              <span className="text-sm text-muted-foreground">
                {done} of {data.journey.length}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Getting started progress">
              <div className="h-full rounded-full bg-success" style={{ width: `${percent}%` }} />
            </div>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {data.journey.map((step) => (
                <li key={step.key}>
                  <Link href={step.href} className="flex items-center gap-2.5 hover:underline">
                    {step.done ? <CircleCheck className="size-4 text-success" aria-hidden /> : <Circle className="size-4 text-muted-foreground" aria-hidden />}
                    <span className={step.done ? "text-muted-foreground line-through" : ""}>{step.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="border bg-card">
            <h2 className="flex items-center justify-between border-b px-5 py-4 font-sans text-base font-semibold">
              Recent orders
              <Link href="/dashboard/user/orders" className="text-sm font-normal text-primary hover:underline">
                All orders
              </Link>
            </h2>
            {data.recentOrders.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted-foreground">No orders yet. When you bring a work home, you can follow it here from payment to your door.</p>
            ) : (
              <ul className="divide-y text-sm">
                {data.recentOrders.map((order) => (
                  <li key={order._id}>
                    <Link href={`/dashboard/user/orders/${order._id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-soft">
                    <span className="min-w-0">
                      <span className="block truncate">{order.listing?.title ?? "A work"}</span>
                      <span className="text-xs text-muted-foreground">{day(order.createdAt)}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      {taka(order.amount)}
                      <span className="block text-xs text-muted-foreground">{ORDER_STATUS[order.status as OrderStatus]?.label ?? order.status}</span>
                    </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
