import type { Tone } from "@/components/dashboard/ui";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";
export type PaymentMethod = "stripe" | "sslcommerz";
export type OrderSide = "buyer" | "seller" | "admin";

export type ShippingAddress = { name: string; phone: string; address: string; city: string };

export type OrderEvent = { status: string; at: string; note: string; by: "buyer" | "artist" | "admin" | "system"; byName?: string };

export type Order = {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  buyer: { name: string; email: string };
  seller: { name: string; businessName: string | null };
  listing: { title: string; image: string; kind: "original" | "print"; edition: string | null; editionSize?: number | null; artist: string | null };
  price: number;
  deliveryFee: number;
  amount: number;
  fee: number;
  sellerEarning: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  method: PaymentMethod;
  shippingAddress: ShippingAddress;
  holdUntil: string | null;
  checkoutUrl: string | null;
  courier: string | null;
  trackingNote: string | null;
  parcelPhotos?: string[];
  refundedAmount: number;
  problem: {
    reason: string;
    photos: string[];
    reportedAt: string;
    artistReply: string | null;
    repliedAt: string | null;
    decision: { outcome: "full" | "partial" | "none"; amount: number; note: string; decidedAt: string } | null;
  } | null;
  reviewed: boolean;
  timeline: OrderEvent[];
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  viewerSide?: OrderSide;
};

export type Payment = {
  _id: string;
  orderId: string;
  transactionId: string;
  gatewayRef: string | null;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: "pending" | "paid" | "failed" | "refunded";
  refunded: number;
  refunds: { reference: string; amount: number; reason: string; at: string }[];
  createdAt: string;
  order?: { buyer: Order["buyer"]; seller: Order["seller"]; listing: Order["listing"]; status: OrderStatus; sellerEarning: number; fee: number };
};

export type Review = {
  _id: string;
  orderId: string;
  reviewerId: string;
  reviewer: { name: string; image: string | null };
  sellerId: string;
  // null for a custom piece, which public lists name without showing
  listingId: string | null;
  listing: { title: string; image: string };
  // only on your own reviews: the studio or artist it was for
  sellerName?: string | null;
  rating: number;
  comment: string;
  isHidden: boolean;
  hiddenReason: string | null;
  createdAt: string;
};

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  pending: { label: "Waiting for payment", tone: "warning" },
  confirmed: { label: "Paid, to be shipped", tone: "info" },
  shipped: { label: "On the way", tone: "info" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "muted" },
  refunded: { label: "Refunded", tone: "muted" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  unpaid: { label: "Unpaid", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  failed: { label: "Not completed", tone: "muted" },
  refunded: { label: "Refunded", tone: "muted" },
};

export const METHOD_LABEL: Record<PaymentMethod, string> = { stripe: "Card (Stripe)", sslcommerz: "SSLCommerz" };

export const SHIP_WITHIN_DAYS = 5;
export const CONFIRM_WITHIN_DAYS = 7;
export const PROBLEM_WITHIN_HOURS = 48;

export const orderCode = (id: string) => `KH-${id.slice(-8).toUpperCase()}`;

export const when = (value: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(new Date(value));

export const day = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date(value));

export function problemWindowOpen(order: Order) {
  return order.status === "delivered" && Boolean(order.deliveredAt) && !order.problem && Date.now() - new Date(order.deliveredAt!).getTime() < PROBLEM_WITHIN_HOURS * 3600 * 1000;
}

export function deadline(from: string | null, days: number) {
  if (!from) return null;
  return new Date(new Date(from).getTime() + days * 24 * 3600 * 1000).toISOString();
}

export function orderPrintLabel(listing: { kind: "original" | "print"; edition: string | null; editionSize?: number | null }) {
  if (listing.kind !== "print") return "One original work";
  if (listing.edition) return `Fine-art print no. ${listing.edition}`;
  return `Fine-art print${listing.editionSize ? `, edition of ${listing.editionSize}` : ""}, numbered when paid`;
}
