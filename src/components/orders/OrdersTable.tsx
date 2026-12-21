"use client";

import { ExternalLink, ReceiptText, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { DetailSheet, downloadCsv, rowProps, SortHeader, TableToolbar } from "@/components/dashboard/table";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import type { Page } from "@/lib/listing";
import { taka } from "@/lib/listing";
import { day, deadline, ORDER_STATUS, type Order, orderCode, type OrderSide, PAYMENT_STATUS, SHIP_WITHIN_DAYS } from "@/lib/order";
import { useApiData } from "@/lib/use-api-data";
import { cn } from "@/lib/utils";
import OrderView from "./OrderView";
import { useDebounced } from "@/lib/use-debounce";

const ENDPOINT: Record<OrderSide, string> = { buyer: "/orders/mine", seller: "/orders/sales", admin: "/orders" };

const TABS: Record<OrderSide, { value: string; label: string }[]> = {
  buyer: [
    { value: "", label: "All" },
    { value: "pending", label: "Waiting for payment" },
    { value: "confirmed", label: "To be shipped" },
    { value: "shipped", label: "On the way" },
    { value: "delivered", label: "Delivered" },
    { value: "refunded", label: "Refunded" },
    { value: "cancelled", label: "Cancelled" },
  ],
  seller: [
    { value: "", label: "All" },
    { value: "confirmed", label: "To ship" },
    { value: "shipped", label: "On the way" },
    { value: "delivered", label: "Delivered" },
    { value: "refunded", label: "Refunded" },
    { value: "cancelled", label: "Cancelled" },
    { value: "problem", label: "Problems" },
  ],
  admin: [
    { value: "", label: "All" },
    { value: "pending", label: "Waiting for payment" },
    { value: "confirmed", label: "To be shipped" },
    { value: "shipped", label: "On the way" },
    { value: "delivered", label: "Delivered" },
    { value: "refunded", label: "Refunded" },
    { value: "cancelled", label: "Cancelled" },
    { value: "problem", label: "Problems" },
  ],
};

const EMPTY: Record<OrderSide, { title: string; text: string }> = {
  buyer: { title: "No orders yet", text: "When you collect a work, you can follow it here from payment to your wall." },
  seller: { title: "No sales yet", text: "Paid orders for your works appear here, ready to ship." },
  admin: { title: "No orders", text: "Orders appear here once buyers start checking out." },
};

export default function OrdersTable({ side, fullPageBase }: { side: OrderSide; fullPageBase?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "";
  const paymentStatus = params.get("payment") ?? "";
  const sort = params.get("sort") ?? "newest";
  const search = params.get("q") ?? "";
  const page = Number(params.get("page") ?? "1") || 1;
  const openId = params.get("order");
  const [term, setTerm] = useState(search);
  const later = useDebounced();

  const query = new URLSearchParams({
    page: String(page),
    limit: "10",
    sort,
    ...(status === "problem" ? { problem: "open" } : status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(search ? { search } : {}),
  });
  const { data, error, reload } = useApiData<Page<Order>>(`${ENDPOINT[side]}?${query}`);
  const opened = useApiData<Order>(openId ? `/orders/${openId}` : null);

  const go = (next: Record<string, string>) => {
    const merged = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value);
      else merged.delete(key);
    }
    if (!("page" in next)) merged.delete("page");
    router.push(`${pathname}?${merged}`, { scroll: false });
  };

  const exportRows = () =>
    data &&
    downloadCsv(
      `khayal-${side === "seller" ? "sales" : "orders"}-page-${page}.csv`,
      ["Order", "Date", "Work", "Buyer", "Studio", "Amount", "Seller receives", "Payment", "Status"],
      data.items.map((o) => [orderCode(o._id), o.createdAt.slice(0, 10), o.listing.title, o.buyer.name, o.seller.businessName ?? o.seller.name, o.amount, o.sellerEarning, o.paymentStatus, o.status]),
    );

  const refresh = () => {
    reload();
    opened.reload();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="chip-row scroll-shade-x [--shade-base:var(--background)]" role="tablist" aria-label="Filter orders">
        {TABS[side].map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => go({ status: tab.value })}
            className={cn("rounded-full border px-4 py-1.5 text-sm", status === tab.value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {side !== "buyer" && (
        <div className="flex flex-wrap gap-3">
          <form
            className="relative w-full max-w-sm"
            onSubmit={(event) => {
              event.preventDefault();
              go({ q: term.trim() });
            }}
          >
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              value={term}
              onChange={(event) => {
                const value = event.target.value;
                setTerm(value);
                later(() => go({ q: value.trim() }));
              }}
              placeholder={side === "admin" ? "Order ID, buyer, studio or work" : "Order ID, buyer or work"}
              aria-label="Search orders"
              className="h-11 w-full rounded-full border bg-background pl-11 pr-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </form>
          {side === "admin" && (
            <select
              value={paymentStatus}
              onChange={(event) => go({ payment: event.target.value })}
              aria-label="Payment status"
              className="h-11 rounded-full border bg-background px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Any payment</option>
              {Object.entries(PAYMENT_STATUS).map(([value, item]) => (
                <option key={value} value={value}>
                  {item.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {error ? (
        <p className="border border-destructive/40 p-6 text-destructive">{error}</p>
      ) : !data ? (
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-20 animate-pulse bg-soft" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState icon={ReceiptText} title={status || search || paymentStatus ? "Nothing here" : EMPTY[side].title} text={status || search || paymentStatus ? "No orders match these filters." : EMPTY[side].text}>
          {side === "buyer" && (
            <Link href="/listings" className="flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">
              Explore the collection
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="orders" onExport={exportRows} />
          {/* on a phone each order is a card, so the amount and status are never off to the side */}
          <ul className="flex flex-col divide-y border bg-card sm:hidden">
            {data.items.map((order) => (
              <li key={order._id}>
                <button type="button" onClick={() => go({ order: order._id, page: String(page) })} className="flex w-full gap-3 p-3 text-left hover:bg-soft/60">
                  <span className="relative size-16 shrink-0 bg-mat">
                    {order.listing.image && <Image src={order.listing.image} alt="" fill sizes="64px" className="object-contain p-1" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate font-display text-lg italic leading-tight">{order.listing.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {orderCode(order._id)} · {day(order.createdAt)}
                      {side === "seller" ? ` · ${order.buyer.name}` : side === "buyer" ? ` · ${order.seller.businessName ?? order.seller.name}` : ` · ${order.buyer.name} from ${order.seller.businessName ?? order.seller.name}`}
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-sm font-medium">{taka(side === "seller" ? order.sellerEarning : order.amount)}</span>
                      <StatusBadge tone={ORDER_STATUS[order.status].tone}>{side === "seller" && order.status === "confirmed" ? "To ship" : ORDER_STATUS[order.status].label}</StatusBadge>
                      {order.problem && !order.problem.decision && <StatusBadge tone="danger">Problem reported</StatusBadge>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="scroll-shade-x hidden overflow-x-auto border bg-card sm:block">
            <table className="w-full min-w-[760px] text-left text-[15px] [&_tr>*:first-child]:sticky [&_tr>*:first-child]:left-0 [&_tr>*:first-child]:z-10 [&_tr>*:first-child]:bg-card">
              <thead className="border-b text-sm text-muted-foreground">
                <tr>
                  <SortHeader label="Order" active={sort === "newest" || sort === "oldest"} direction={sort === "oldest" ? "asc" : "desc"} onSort={() => go({ sort: sort === "newest" ? "oldest" : "newest" })} />
                  <th className="px-4 py-3 font-medium">Work</th>
                  {side === "seller" && <th className="px-4 py-3 font-medium">Buyer</th>}
                  {side === "admin" && <th className="px-4 py-3 font-medium">Buyer and seller</th>}
                  <SortHeader
                    label={side === "seller" ? "You receive" : "Amount"}
                    active={sort.startsWith("amount")}
                    direction={sort === "amount-asc" ? "asc" : "desc"}
                    onSort={() => go({ sort: sort === "amount-desc" ? "amount-asc" : "amount-desc" })}
                  />
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.items.map((order) => {
                  const shipBy = order.status === "confirmed" ? deadline(order.paidAt, SHIP_WITHIN_DAYS) : null;
                  return (
                    <tr key={order._id} {...rowProps(() => go({ order: order._id, page: String(page) }))}>
                      <td className="px-4 py-3">
                        <span className="block whitespace-nowrap font-mono text-sm">{orderCode(order._id)}</span>
                        <span className="block text-xs text-muted-foreground">{day(order.createdAt)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="relative size-12 shrink-0 bg-mat">
                            {order.listing.image && <Image src={order.listing.image} alt="" fill sizes="48px" className="object-contain p-1" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block max-w-[14rem] truncate font-display text-lg italic" title={order.listing.title}>
                              {order.listing.title}
                            </span>
                            <span className="block truncate text-xs text-muted-foreground">{side === "buyer" ? order.seller.businessName ?? order.seller.name : order.listing.kind === "print" ? (order.listing.edition ? `Print no. ${order.listing.edition}` : "Print") : "Original"}</span>
                          </span>
                        </div>
                      </td>
                      {side === "seller" && <td className="px-4 py-3">{order.buyer.name}</td>}
                      {side === "admin" && (
                        <td className="max-w-[12rem] px-4 py-3">
                          <span className="block truncate" title={order.buyer.name}>{order.buyer.name}</span>
                          <span className="block truncate text-xs text-muted-foreground" title={order.seller.businessName ?? order.seller.name}>
                            from {order.seller.businessName ?? order.seller.name}
                          </span>
                        </td>
                      )}
                      <td className="whitespace-nowrap px-4 py-3">
                        {taka(side === "seller" ? order.sellerEarning : order.amount)}
                        {order.refundedAmount > 0 && <span className="block text-xs text-muted-foreground">{taka(order.refundedAmount)} refunded</span>}
                        {/* payment sits with the money, so the status column stays in view on narrower screens */}
                        {side !== "seller" && (
                          <span className="mt-1 block">
                            <StatusBadge tone={PAYMENT_STATUS[order.paymentStatus].tone}>{PAYMENT_STATUS[order.paymentStatus].label}</StatusBadge>
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge tone={ORDER_STATUS[order.status].tone}>{side === "seller" && order.status === "confirmed" ? "To ship" : ORDER_STATUS[order.status].label}</StatusBadge>
                          {order.problem && !order.problem.decision && <StatusBadge tone="danger">Problem reported</StatusBadge>}
                          {shipBy && side !== "buyer" && <span className="text-xs text-muted-foreground">Ship by {day(shipBy)}</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {data && data.meta.totalPages > 1 && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={(p) => go({ page: String(p) })} />}

      <DetailSheet
        open={Boolean(openId)}
        onOpenChange={(next) => !next && go({ order: "", page: String(page) })}
        title={opened.data ? opened.data.listing.title : "Loading..."}
        description={opened.data ? `Order ${orderCode(opened.data._id)}` : undefined}
      >
        {opened.error ? (
          <p className="text-destructive">{opened.error}</p>
        ) : !opened.data ? (
          <div className="h-64 animate-pulse bg-soft" />
        ) : (
          <>
            {fullPageBase && (
              <Link href={`${fullPageBase}/${opened.data._id}`} className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                Open the full order page <ExternalLink className="size-3.5" aria-hidden />
              </Link>
            )}
            <OrderView order={opened.data} side={side} onChange={refresh} compact />
          </>
        )}
      </DetailSheet>
    </div>
  );
}
