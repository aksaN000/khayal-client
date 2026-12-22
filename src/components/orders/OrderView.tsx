"use client";

import { Check, Clock, ExternalLink, MapPin, Package, ReceiptText, Star, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/dashboard/ui";
import { afterArtist, taka } from "@/lib/listing";
import { CONFIRM_WITHIN_DAYS, deadline, METHOD_LABEL, ORDER_STATUS, type Order, orderCode, type OrderSide, PAYMENT_STATUS, problemWindowOpen, SHIP_WITHIN_DAYS, when, orderPrintLabel } from "@/lib/order";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import OrderActionDialog, { type ActionKind } from "./OrderActions";

const STEPS = [
  { key: "paid", label: "Paid", icon: ReceiptText },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Package },
  { key: "reviewed", label: "Reviewed", icon: Star },
] as const;

export function OrderTracker({ order }: { order: Order }) {
  if (order.status === "pending") return null;
  const reached = [Boolean(order.paidAt), Boolean(order.shippedAt), Boolean(order.deliveredAt), order.reviewed];
  const stopped = order.status === "cancelled" || order.status === "refunded";
  const current = reached.lastIndexOf(true);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {STEPS.map((step, index) => {
        const done = reached[index];
        return (
          <li key={step.key} className="flex flex-col items-center gap-2 text-center">
            <div className="flex w-full items-center">
              <span className={cn("h-0.5 flex-1", index === 0 ? "invisible" : done ? "bg-success" : "bg-border")} />
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full border-2",
                  done ? "border-success bg-success text-background" : index === current + 1 && !stopped ? "border-primary text-primary" : "border-border text-muted-foreground",
                )}
                aria-current={index === current ? "step" : undefined}
              >
                <step.icon className="size-4.5" aria-hidden />
              </span>
              <span className={cn("h-0.5 flex-1", index === STEPS.length - 1 ? "invisible" : reached[index + 1] ? "bg-success" : "bg-border")} />
            </div>
            <span className={cn("text-xs sm:text-sm", done ? "font-semibold" : "text-muted-foreground")}>
              {step.label}
              <span className="sr-only">{done ? ", done" : ", not yet"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function nextStep(order: Order, side: OrderSide) {
  const party = order.seller.businessName ? "studio" : "artist";
  const shipBy = deadline(order.paidAt, SHIP_WITHIN_DAYS);
  const autoDeliver = deadline(order.shippedAt, CONFIRM_WITHIN_DAYS);
  if (order.status === "pending") return side === "buyer" ? "Payment is not finished yet. The work is held for you until the time below runs out, then it is released." : "Waiting for the buyer to pay.";
  if (order.status === "confirmed") {
    if (side === "seller") return `Pack and ship by ${when(shipBy!)}. If it is not marked shipped by then, the order is cancelled and the buyer refunded automatically.`;
    if (side === "buyer") return `The ${party} ships by ${when(shipBy!)}. Until it ships you can cancel for a full refund.`;
    return `The ${party} must ship by ${when(shipBy!)}.`;
  }
  if (order.status === "shipped") {
    if (side === "buyer") return `Confirm when it arrives. If you do nothing, it is marked delivered on ${when(autoDeliver!)}.`;
    return `Waiting for the buyer to confirm. It is marked delivered automatically on ${when(autoDeliver!)}.`;
  }
  if (order.status === "delivered") {
    if (order.problem && !order.problem.decision) return side === "admin" ? "A problem is open. Read both sides and decide." : "A problem is open. Our team will decide within 2 days.";
    if (side === "buyer") return order.reviewed ? `All done. Thank you for collecting from a Khayal ${party}.` : `All done. A short review helps the ${party} and other collectors.`;
    return "Complete.";
  }
  if (order.status === "cancelled") return "This order was cancelled.";
  return `${taka(order.refundedAmount)} was refunded to the original payment method.`;
}

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="eyebrow font-sans text-muted-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function Row({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4 py-1.5 text-[15px]", strong && "border-t pt-3 font-semibold")}>
      <dt className={strong ? "" : "text-muted-foreground"}>{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

const BY: Record<Order["timeline"][number]["by"], string> = { buyer: "Buyer", artist: "Artist", admin: "Khayal", system: "Automatic" };

// who did a step: the buyer sees the studio as one shop, while the studio's team and Khayal see which member acted
function actor(item: Order["timeline"][number], party: "studio" | "artist", side: OrderSide) {
  if (item.by !== "artist") return BY[item.by];
  if (party === "artist") return "Artist";
  return side !== "buyer" && item.byName ? `By ${item.byName} for the studio` : "Studio";
}

// photos attached to an order (the packed parcel, or a reported problem), each opening full size
function PhotoLinks({ photos, label }: { photos: string[]; label: string }) {
  return (
    <>
      {photos.map((photo, index) => (
        <a key={photo} href={photo} target="_blank" rel="noreferrer" className="relative size-20 bg-mat" aria-label={`Open ${label} ${index + 1}`}>
          <Image src={photo} alt="" fill sizes="80px" className="object-cover" unoptimized />
        </a>
      ))}
    </>
  );
}

// Minutes and seconds left on an unpaid checkout's hold; refreshes the order once the hold ends.
function HoldTimer({ until, onEnd }: { until: string; onEnd: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, new Date(until).getTime() - now);
  useEffect(() => {
    if (left === 0) {
      onEnd();
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [left === 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const minutes = Math.floor(left / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);
  return (
    <p className="mt-1 font-semibold tabular-nums" aria-live="off">
      {left > 0 ? `Held for you for ${minutes}:${String(seconds).padStart(2, "0")} more` : "The hold has ended"}
    </p>
  );
}

// The buyer can let go of an unpaid checkout at once, which releases the work for others.
function CancelCheckout({ id, onDone }: { id: string; onDone: () => void }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} className="rounded-full border border-destructive/40 px-5 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/5">
        Cancel this order
      </button>
    );
  return (
    <span className="flex flex-wrap items-center gap-2 rounded-full border px-3 py-1.5 text-sm">
      Release the work?
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await sendJson(`/orders/${id}/abandon`, "POST", { reason: "cancelled" });
            toast.success("The order is cancelled and the work released");
            onDone();
          } catch (error) {
            toast.error((error as Error).message);
            setBusy(false);
          }
        }}
        className="rounded-full bg-destructive px-3 py-1 font-semibold text-white"
      >
        {busy ? "Cancelling..." : "Yes, cancel"}
      </button>
      <button type="button" onClick={() => setAsking(false)} className="rounded-full px-3 py-1 hover:bg-soft">
        Keep it
      </button>
    </span>
  );
}

export default function OrderView({ order, side, onChange, compact }: { order: Order; side: OrderSide; onChange: () => void; compact?: boolean }) {
  const [action, setAction] = useState<ActionKind | null>(null);
  const studio = order.seller.businessName ?? order.seller.name;
  const party = order.seller.businessName ? "studio" : "artist";
  const paid = Boolean(order.paidAt);

  const actions: { kind: ActionKind | "pay"; label: string; primary?: boolean; danger?: boolean }[] = [];
  if (side === "buyer") {
    if (order.status === "pending" && order.checkoutUrl) actions.push({ kind: "pay", label: "Finish payment", primary: true });
    if (order.status === "shipped") actions.push({ kind: "deliver", label: "It arrived", primary: true });
    if (order.status === "delivered" && !order.reviewed) actions.push({ kind: "review", label: `Review the ${party}`, primary: true });
    if (order.status === "confirmed") actions.push({ kind: "cancel", label: "Cancel and refund", danger: true });
    if (problemWindowOpen(order)) actions.push({ kind: "problem", label: "Report a problem", danger: true });
  }
  if (side === "seller") {
    if (order.status === "confirmed") actions.push({ kind: "ship", label: "Mark as shipped", primary: true });
    if (order.problem && !order.problem.artistReply && !order.problem.decision) actions.push({ kind: "reply", label: "Reply to the problem", primary: true });
  }
  if (side === "admin") {
    if (order.problem && !order.problem.decision) actions.push({ kind: "decide", label: "Decide on the problem", primary: true });
    if (order.paymentStatus === "paid" && order.refundedAmount < order.amount) actions.push({ kind: "refund", label: "Refund", danger: true });
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone={ORDER_STATUS[order.status].tone}>{ORDER_STATUS[order.status].label}</StatusBadge>
        {/* "Paid" next to "Paid, to be shipped" or "On the way" says nothing new, so the payment shows only when it differs */}
        {!(order.paymentStatus === "paid" && ["confirmed", "shipped", "delivered"].includes(order.status)) && !(order.paymentStatus === "refunded" && order.status === "refunded") && (
          <StatusBadge tone={PAYMENT_STATUS[order.paymentStatus].tone}>{PAYMENT_STATUS[order.paymentStatus].label}</StatusBadge>
        )}
        {order.problem && !order.problem.decision && <StatusBadge tone="danger">Problem reported</StatusBadge>}
        <span className="text-sm text-muted-foreground">
          {orderCode(order._id)} · placed {when(order.createdAt)}
        </span>
      </div>

      <OrderTracker order={order} />

      <div className="flex gap-3 rounded-xl bg-soft p-4 text-[15px]">
        {order.status === "delivered" && !(order.problem && !order.problem.decision) ? (
          <Check className="mt-0.5 size-4.5 shrink-0 text-primary" aria-hidden />
        ) : (
          <Clock className="mt-0.5 size-4.5 shrink-0 text-primary" aria-hidden />
        )}
        <div>
          <p>{nextStep(order, side)}</p>
          {order.status === "pending" && order.holdUntil && side === "buyer" && <HoldTimer until={order.holdUntil} onEnd={onChange} />}
        </div>
      </div>

      {(actions.length > 0 || paid || (side === "buyer" && order.status === "pending")) && (
        <div className="flex flex-wrap gap-2">
          {actions.map((item) =>
            item.kind === "pay" ? (
              <a key="pay" href={order.checkoutUrl!} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
                {item.label}
              </a>
            ) : (
              <button
                key={item.kind}
                type="button"
                onClick={() => setAction(item.kind as ActionKind)}
                className={cn(
                  "rounded-full px-5 py-2.5 text-sm font-semibold",
                  item.primary ? "bg-primary text-primary-foreground" : item.danger ? "border border-destructive/40 text-destructive hover:bg-destructive/5" : "border hover:bg-soft",
                )}
              >
                {item.label}
              </button>
            ),
          )}
          {side === "buyer" && order.status === "pending" && <CancelCheckout id={order._id} onDone={onChange} />}
          {paid && (
            <Link href={`/receipt/${order._id}`} target="_blank" className="flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-semibold hover:bg-soft">
              <ReceiptText className="size-4" aria-hidden /> Receipt
            </Link>
          )}
        </div>
      )}

      <div className={cn("grid gap-7", !compact && "lg:grid-cols-2")}>
        <Section title="The work">
          <Link href={`/listings/${order.listingId}`} className="group flex items-center gap-4">
            <span className="relative size-20 shrink-0 bg-mat">
              {order.listing.image && <Image src={order.listing.image} alt="" fill sizes="80px" className="object-contain p-1.5" />}
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xl italic leading-snug group-hover:text-primary">{order.listing.title}</span>
              <span className="block text-sm text-muted-foreground">
                {order.listing.artist ? `${afterArtist(order.listing.artist)} · ` : ""}
                {studio}
              </span>
              <span className="block text-sm text-muted-foreground">{orderPrintLabel(order.listing)}</span>
            </span>
          </Link>
        </Section>

        <Section title="Payment">
          <dl>
            <Row label="The work" value={taka(order.price)} />
            <Row label="Delivery" value={taka(order.deliveryFee)} />
            <Row label="Total" value={taka(order.amount)} strong />
            {side !== "buyer" && (
              <>
                <Row label="Khayal fee (12% of the work)" value={`− ${taka(order.fee)}`} />
                <Row label={`${side === "seller" ? "You receive" : party === "studio" ? "The studio receives" : "The artist receives"}, with delivery`} value={order.refundedAmount >= order.amount ? "Nothing, the order was refunded in full" : taka(order.sellerEarning)} />
              </>
            )}
            {order.refundedAmount > 0 && <Row label="Refunded" value={`− ${taka(order.refundedAmount)}`} />}
            <Row label="Method" value={METHOD_LABEL[order.method]} />
            {order.paidAt && <Row label="Paid on" value={when(order.paidAt)} />}
          </dl>
        </Section>

        <Section title="Delivery">
          <div className="flex gap-3 text-[15px]">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            {side === "seller" && !paid ? (
              <p className="text-muted-foreground">Shown after payment.</p>
            ) : (
              <p>
                {order.shippingAddress.name}, {order.shippingAddress.phone}
                <br />
                {/* many people end the address with the city already, so it is not written twice */}
                {order.shippingAddress.address.trim().toLowerCase().endsWith(order.shippingAddress.city.trim().toLowerCase())
                  ? order.shippingAddress.address
                  : `${order.shippingAddress.address}, ${order.shippingAddress.city}`}
              </p>
            )}
          </div>
          {order.courier && (
            <p className="flex gap-3 text-[15px]">
              <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                {order.courier}
                {order.trackingNote ? ` · ${order.trackingNote}` : ""}
                {order.shippedAt ? <span className="block text-sm text-muted-foreground">Shipped {when(order.shippedAt)}</span> : null}
              </span>
            </p>
          )}
          {order.parcelPhotos && order.parcelPhotos.length > 0 && (
            <div className="flex flex-wrap gap-2 pl-7">
              <PhotoLinks photos={order.parcelPhotos} label="parcel photo" />
            </div>
          )}
        </Section>

        {side !== "buyer" && (
          <Section title="People">
            <dl>
              <Row label="Buyer" value={side === "admin" ? `${order.buyer.name} · ${order.buyer.email}` : order.buyer.name} />
              <Row
                label={order.seller.businessName ? "Studio" : "Artist"}
                value={
                  <Link href={`/artists/${order.sellerId}`} className="inline-flex items-center gap-1 hover:underline">
                    {studio} <ExternalLink className="size-3" aria-hidden />
                  </Link>
                }
              />
            </dl>
          </Section>
        )}
      </div>

      {order.problem && (
        <Section title="Problem report">
          <div className="flex flex-col gap-3 border border-destructive/30 p-4">
            <p className="text-sm text-muted-foreground">Buyer, {when(order.problem.reportedAt)}</p>
            <p className="whitespace-pre-line text-[15px]">{order.problem.reason}</p>
            <div className="flex flex-wrap gap-2">
              <PhotoLinks photos={order.problem.photos} label="photo" />
            </div>
            {order.problem.artistReply ? (
              <div className="border-l-2 pl-3">
                <p className="text-sm text-muted-foreground">
                  {party === "studio" ? "Studio" : "Artist"}, {when(order.problem.repliedAt!)}
                </p>
                <p className="whitespace-pre-line text-[15px]">{order.problem.artistReply}</p>
              </div>
            ) : (
              !order.problem.decision && (
                <p className="border-l-2 pl-3 text-sm text-muted-foreground">
                  No reply from the {party} yet.{side === "admin" ? " You can wait for their side or decide without it." : ""}
                </p>
              )
            )}
            {order.problem.decision && (
              <div className="rounded-lg bg-soft p-3">
                <p className="text-sm font-semibold">
                  Khayal decided: {order.problem.decision.outcome === "none" ? "no refund" : `${taka(order.problem.decision.amount)} refunded`}
                </p>
                <p className="text-[15px]">{order.problem.decision.note}</p>
              </div>
            )}
          </div>
        </Section>
      )}

      <Section title="Timeline">
        <ol className="flex flex-col">
          {[...order.timeline].reverse().map((item, index) => (
            <li key={`${item.at}-${index}`} className="relative flex gap-4 pb-5 last:pb-0">
              <span className="relative flex flex-col items-center">
                <span className={cn("mt-1.5 size-2.5 rounded-full", index === 0 ? "bg-primary" : "bg-border")} />
                <span className="w-px flex-1 bg-border" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px]">{item.note}</span>
                <span className="block text-xs text-muted-foreground">
                  {when(item.at)} · {actor(item, party, side)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <OrderActionDialog order={order} kind={action} onClose={() => setAction(null)} onDone={onChange} />
    </div>
  );
}
