"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CircleCheck, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { taka } from "@/lib/listing";
import { type Order, orderCode } from "@/lib/order";
import { authedFetch, sendJson } from "@/lib/use-api";

type State = { kind: "checking" } | { kind: "paid"; order: Order } | { kind: "waiting"; order: Order } | { kind: "refunded"; order: Order } | { kind: "error"; message: string };

// the order as the page should tell it: paid, refunded straight away because the work was gone, or still on its way
const stateOf = (order: Order): State => (order.paymentStatus === "paid" ? { kind: "paid", order } : order.paymentStatus === "refunded" ? { kind: "refunded", order } : { kind: "waiting", order });

function Petals() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute block h-5 w-2.5 rounded-[50%] bg-primary/70"
            style={{ rotate: `${(i / 12) * 360 + 90}deg` }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: Math.cos(angle) * 120, y: Math.sin(angle) * 120, opacity: [0, 1, 0], scale: 1 }}
            transition={{ duration: 1.6, ease: "easeOut", delay: 0.1 + (i % 3) * 0.05 }}
          />
        );
      })}
    </div>
  );
}

export default function SuccessView() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const orderId = params.get("order");
  const [state, setState] = useState<State>({ kind: "checking" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!sessionId) {
      if (orderId) {
        authedFetch<Order>(`/orders/${orderId}`)
          .then((order) => setState(stateOf(order)))
          .catch((e: Error) => setState({ kind: "error", message: e.message }));
      }
      return;
    }
    let tries = 0;
    const check = () =>
      sendJson<{ order: Order; paid: boolean }>("/payments/stripe/confirm", "POST", { sessionId })
        .then(({ order, paid }) => {
          if (paid || order.paymentStatus === "refunded") setState(stateOf(order));
          else if (tries++ < 4) setTimeout(check, 2000);
          else setState({ kind: "waiting", order });
        })
        .catch((e: Error) => setState({ kind: "error", message: e.message }));
    check();
  }, [sessionId, orderId]);

  const view: State = !sessionId && !orderId ? { kind: "error", message: "This page needs a payment reference." } : state;

  if (view.kind === "checking") {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        <p className="text-lg">Confirming your payment with the gateway...</p>
        <p className="text-sm text-muted-foreground">This takes a few seconds. Please keep this page open.</p>
      </div>
    );
  }
  if (view.kind === "error") {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="text-4xl">We could not confirm this payment</h1>
        <p className="max-w-md text-muted-foreground">{view.message} If money left your account, it is safe: open My purchases, or contact us and we will sort it out.</p>
        <Link href="/dashboard/user/orders" className="rounded-full border px-6 py-2.5 font-semibold hover:bg-soft">
          My purchases
        </Link>
      </div>
    );
  }

  if (view.kind === "refunded") {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="text-4xl">Your payment was refunded</h1>
        <p className="max-w-md text-muted-foreground">
          &ldquo;{view.order.listing.title}&rdquo; found a home with someone else just before your payment arrived, so the full {taka(view.order.amount)} is on its way back to you. Nothing else is needed.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`/dashboard/user/orders/${view.order._id}`} className="rounded-full border px-6 py-2.5 font-semibold hover:bg-soft">
            See the order
          </Link>
          <Link href="/listings" className="rounded-full px-6 py-2.5 font-semibold text-primary hover:underline">
            Keep exploring
          </Link>
        </div>
      </div>
    );
  }

  const { order } = view;
  const paid = view.kind === "paid";
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 py-16 text-center">
      <div className="relative flex size-28 items-center justify-center">
        {paid && <Petals />}
        <span className="flex size-20 items-center justify-center rounded-full bg-success/12">
          <CircleCheck className="size-10 text-success" aria-hidden />
        </span>
      </div>
      <div>
        <h1 className="text-5xl">{paid ? "It's yours" : "Payment received, confirming"}</h1>
        <p className="mt-3 text-muted-foreground">
          {paid
            ? `${order.seller.businessName ?? order.seller.name} has been told and will ship within 5 days. We will let you know when it is on the way.`
            : "The gateway is still finishing. Your order page will update on its own in a minute."}
        </p>
      </div>
      <div className="flex w-full items-center gap-4 border bg-card p-4 text-left">
        <span className="relative size-20 shrink-0 bg-mat">
          {order.listing.image && <Image src={order.listing.image} alt="" fill sizes="80px" className="object-contain p-1.5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-xl italic">{order.listing.title}</span>
          <span className="block text-sm text-muted-foreground">
            Order {orderCode(order._id)} · {taka(order.amount)} paid
          </span>
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href={`/dashboard/user/orders/${order._id}`} className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">
          Follow your order
        </Link>
        {paid && (
          <Link href={`/receipt/${order._id}`} className="rounded-full border px-6 py-3 font-semibold hover:bg-soft">
            Receipt
          </Link>
        )}
        <Link href="/listings" className="rounded-full px-6 py-3 font-semibold text-primary hover:underline">
          Keep exploring
        </Link>
      </div>
    </div>
  );
}
