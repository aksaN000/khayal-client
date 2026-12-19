import { Store } from "lucide-react";
import Link from "next/link";
import { taka } from "@/lib/listing";
import { serverFetch } from "@/lib/server-api";

type Snapshot = { kpis: { earnings: { current: number }; orders: { current: number } }; totals: { live: number }; attention: { toShip: number; problems: number } };

// The shop in three numbers, on the artist's personal overview; the full picture is the Business overview.
export default async function ShopSnapshot() {
  const data = await serverFetch<Snapshot>("/analytics/seller?range=30d").catch(() => null);
  if (!data) return null;
  const waiting = data.attention.toShip + data.attention.problems;
  return (
    <section className="border bg-card p-5">
      <h2 className="flex items-center gap-2 font-sans text-base font-semibold">
        <Store className="size-4 text-primary" aria-hidden /> Your shop
      </h2>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[
          ["Earned, 30 days", taka(Math.round(data.kpis.earnings.current))],
          ["Paid orders", String(data.kpis.orders.current)],
          ["Works on offer", String(data.totals.live)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-soft/60 px-2 py-3">
            <dd className="font-display text-2xl leading-none">{value}</dd>
            <dt className="mt-1 text-[11px] text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>
      {waiting > 0 && (
        <Link href="/dashboard/seller/sales" className="mt-4 block rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
          {waiting === 1 ? "1 order needs you" : `${waiting} orders need you`} →
        </Link>
      )}
      <Link href="/dashboard/seller/business" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
        Business overview
      </Link>
    </section>
  );
}
