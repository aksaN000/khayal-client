import { Circle, CircleCheck, Compass, Heart, MessageCircle, Newspaper, ReceiptText, Sparkles, Star, Users, Wallet } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ChartCard, DonutChart, PIE_COLORS, TrendChart } from "@/components/dashboard/charts/charts";
import { AttentionList, InfoTip, KpiCard, type Metric } from "@/components/dashboard/insights";
import { PageTitle, Panel, StatCard } from "@/components/dashboard/ui";
import { bylineOf, type Listing, taka, thumbOf } from "@/lib/listing";
import { ORDER_STATUS, type OrderStatus } from "@/lib/order";
import { getServerSession, serverFetch } from "@/lib/server-api";

export type Overview = {
  orders: { total: number; inProgress: number; toConfirm: number; delivered: number };
  spend: Metric;
  reviews: number;
  saved: { count: number; value: number; available: number; gone: number; studios: number };
  taste: { name: string; n: number }[];
  recentOrders: { _id: string; listing?: { title: string }; amount: number; status: string; createdAt: string }[];
  application: { type?: "verify" | "shop"; businessName: string | null; status: "pending" | "approved" | "rejected"; rejectionReason: string | null; createdAt: string } | null;
  journey: { key: string; label: string; done: boolean; href: string }[];
  art?: { followers: number; posts: number; appreciations: number; comments: number };
};

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

// What you collect, save and review: the same for explorers and for artists, who collect too.
export default async function PersonalOverview({ name, side, artist = false }: { name: string; side: (data: Overview) => React.ReactNode; artist?: boolean }) {
  const [data, saved, session] = await Promise.all([
    serverFetch<Overview>("/analytics/me"),
    serverFetch<Listing[]>("/wishlist").catch(() => [] as Listing[]),
    getServerSession().catch(() => null),
  ]);
  const first = name.split(" ")[0];
  const done = data.journey.filter((step) => step.done).length;
  const percent = Math.round((done / data.journey.length) * 100);
  const taste = tasteRows(data.taste);

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title={`Welcome, ${first}`} description={artist ? "What you share and who follows it, then what you collected and saved as a collector yourself." : "What you collected, the works you saved and the kind of art you keep coming back to."}>
        <Link href="/listings" className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground max-sm:hidden">
          <Compass className="size-4" aria-hidden /> Explore art
        </Link>
      </PageTitle>

      {/* an artist's home starts with their own work and the people around it, not with shopping */}
      {artist && data.art && (
        <section aria-label="Your art" className="flex flex-col gap-3">
          <h2 className="font-sans text-base font-semibold">Your art</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard icon={Users} label="Followers" value={String(data.art.followers)} hint="People who follow your work" />
            <StatCard icon={Newspaper} label="Posts" value={String(data.art.posts)} hint="Share a sketch or a work in progress" href={session ? `/people/${session.user.id}` : "/feed"} />
            <StatCard icon={Sparkles} label="Appreciations" value={String(data.art.appreciations)} hint="On everything you posted" />
            <StatCard icon={MessageCircle} label="Comments" value={String(data.art.comments)} hint="Conversations under your posts" />
          </div>
          <h2 className="mt-3 font-sans text-base font-semibold">As a collector</h2>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon={ReceiptText}
          label="Purchases"
          value={String(data.orders.total)}
          hint={data.orders.inProgress ? `${data.orders.inProgress} in progress` : "See all purchases"}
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
          hint={data.saved.studios ? `From ${data.saved.studios} studio${data.saved.studios === 1 ? "" : "s"}` : "Open your saved works"}
          href="/dashboard/user/saved"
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
                  <DonutChart data={taste.map((row) => ({ name: row.name, value: row.n }))} legend={false} compact />
                  <ul className="flex flex-col gap-2 text-sm">
                    {taste.map((row, i) => (
                      <li key={row.name} className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="size-2.5 shrink-0 rounded-full" style={{ background: PIE_COLORS[i] }} aria-hidden />
                          <span className="truncate">{row.name}</span>
                        </span>
                        <span className="shrink-0 text-muted-foreground">{row.percent}%</span>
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
              <Link href="/dashboard/user/saved" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Saved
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
                  <InfoTip text="Prices of saved works that are still available. Works that sold stay in your saved works so you can find the studio again." />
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
                          <span className="truncate">{bylineOf(work)}</span>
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

        {/* what needs doing comes first on a phone, where this column would otherwise sit below every chart */}
        <div className="order-first flex min-w-0 flex-col gap-4 xl:order-none">
          <AttentionList
            items={[
              { count: data.orders.toConfirm, title: "Confirm a delivery", text: "Your parcel was shipped. Confirm when it arrives so the studio is paid.", href: "/dashboard/user/orders", tone: "urgent" },
              { count: data.saved.gone, title: "Saved works that sold", text: "Visit the studio to see similar pieces.", href: "/dashboard/user/saved" },
            ]}
          />

          {side(data)}

          {done < data.journey.length && (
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
          )}

          <section className="border bg-card">
            <h2 className="flex items-center justify-between border-b px-5 py-4 font-sans text-base font-semibold">
              Recent purchases
              <Link href="/dashboard/user/orders" className="text-sm font-normal text-primary hover:underline">
                All purchases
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

// the top four categories and the rest as "Other", with shares rounded so they always add up to 100
function tasteRows(rows: { name: string; n: number }[]) {
  const top = rows.length > 5 ? [...rows.slice(0, 4), { name: "Other", n: rows.slice(4).reduce((sum, row) => sum + row.n, 0) }] : rows;
  const total = top.reduce((sum, row) => sum + row.n, 0) || 1;
  const exact = top.map((row) => (row.n / total) * 100);
  const percent = exact.map(Math.floor);
  let left = 100 - percent.reduce((sum, value) => sum + value, 0);
  for (const i of exact.map((value, i) => i).sort((a, b) => exact[b] - percent[b] - (exact[a] - percent[a]))) {
    if (left <= 0) break;
    percent[i] += 1;
    left -= 1;
  }
  return top.map((row, i) => ({ ...row, percent: percent[i] }));
}
