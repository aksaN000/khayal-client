import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { taka } from "@/lib/listing";
import { METHOD_LABEL, type Order, orderCode, type Payment, when, orderPrintLabel } from "@/lib/order";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import PrintButton from "./PrintButton";

export const metadata: Metadata = { title: "Receipt", robots: { index: false } };

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between border-t border-foreground/30 pt-3 text-lg font-semibold" : "flex justify-between py-1.5"}>
      <dt className={strong ? "" : "text-muted-foreground"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await currentUser(`/receipt/${id}`);
  const order = await serverFetch<Order>(`/orders/${id}`).catch((error) => {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) return null;
    throw error;
  });
  if (!order || !order.paidAt) notFound();
  const payments = await serverFetch<{ items: Payment[] }>(`/payments/${order.viewerSide === "admin" ? "" : "mine"}?search=${order._id.slice(-8)}&as=${order.viewerSide === "seller" ? "seller" : "buyer"}&limit=50`).catch(() => null);
  const payment = payments?.items.find((item) => item.orderId === order._id);
  const studio = order.seller.businessName ?? order.seller.name;
  const back = order.viewerSide === "seller" ? `/dashboard/seller/sales?order=${order._id}` : order.viewerSide === "admin" ? `/dashboard/admin/orders?order=${order._id}` : `/dashboard/user/orders/${order._id}`;

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={back} className="text-sm text-muted-foreground hover:text-foreground">
          Back to the order
        </Link>
        <PrintButton />
      </div>

      <article className="border bg-card p-8 sm:p-12 print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b pb-8">
          <div>
            <p className="font-display text-4xl font-semibold">Khayal</p>
            <p className="text-sm text-muted-foreground">Where imagination finds a home · Dhaka, Bangladesh</p>
          </div>
          <div className="text-right">
            <p className="text-2xl">Receipt</p>
            <p className="font-mono text-sm">{orderCode(order._id)}</p>
            <p className="text-sm text-muted-foreground">Paid {when(order.paidAt)}</p>
          </div>
        </header>

        <section className="grid gap-8 border-b py-8 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Billed to</p>
            <p className="mt-2">{order.buyer.name}</p>
            <p className="text-sm text-muted-foreground">{order.buyer.email}</p>
            <p className="mt-2 text-sm">
              Deliver to {order.shippingAddress.name}, {order.shippingAddress.phone}
              <br />
              {order.shippingAddress.address}, {order.shippingAddress.city}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sold by</p>
            <p className="mt-2">{studio}</p>
            <p className="text-sm text-muted-foreground">A verified studio on Khayal</p>
          </div>
        </section>

        <section className="py-8">
          <p className="font-display text-2xl italic">{order.listing.title}</p>
          <p className="text-sm text-muted-foreground">
            {orderPrintLabel(order.listing)}
            {order.listing.artist ? `, after an original by ${order.listing.artist}` : ""}
          </p>
          <dl className="mt-6 text-[15px]">
            <Line label="The work" value={taka(order.price)} />
            <Line label="Delivery" value={taka(order.deliveryFee)} />
            <Line label="Total paid" value={taka(order.amount)} strong />
            {order.refundedAmount > 0 && <Line label="Refunded" value={`− ${taka(order.refundedAmount)}`} />}
          </dl>
        </section>

        <section className="grid gap-2 border-t pt-6 text-sm text-muted-foreground">
          <p>
            Paid by {METHOD_LABEL[order.method]}
            {payment ? `, transaction ${payment.transactionId}` : ""}. Amounts are in Bangladeshi taka.
          </p>
          {payment?.refunds.map((refund) => (
            <p key={refund.reference}>
              Refund {refund.reference}: {taka(refund.amount)} on {when(refund.at)}.
            </p>
          ))}
          {(await getSite()).testPayments && <p>Khayal runs in test mode for this project. No real money moved.</p>}
        </section>
      </article>
    </div>
  );
}
