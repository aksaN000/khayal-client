"use client";

import { Search, WalletCards } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DetailList, DetailSheet, downloadCsv, rowProps, TableToolbar } from "@/components/dashboard/table";
import { EmptyState, StatusBadge, type Tone } from "@/components/dashboard/ui";
import Pagination from "@/components/Pagination";
import { taka } from "@/lib/listing";
import { METHOD_LABEL, orderCode, type Payment, when } from "@/lib/order";
import { useApiData } from "@/lib/use-api-data";
import { cn } from "@/lib/utils";

type Result = { items: Payment[]; sums: { amount: number; refunded: number }; meta: { page: number; limit: number; total: number; totalPages: number } };

const STATUS: Record<Payment["status"], { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  refunded: { label: "Refunded", tone: "muted" },
};

export default function Transactions() {
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Payment | null>(null);
  const query = new URLSearchParams({ page: String(page), limit: "12", ...(status ? { status } : {}), ...(method ? { method } : {}), ...(search ? { search } : {}) });
  const { data, error } = useApiData<Result>(`/payments?${query}`);

  const exportRows = () =>
    data &&
    downloadCsv(
      `khayal-transactions-page-${page}.csv`,
      ["Transaction", "Order", "Date", "Buyer", "Seller", "Method", "Amount", "Khayal fee", "Refunded", "Status"],
      data.items.map((p) => [p.transactionId, orderCode(p.orderId), p.createdAt.slice(0, 10), p.order?.buyer.name, p.order?.seller.businessName ?? p.order?.seller.name, p.method, p.amount, p.order?.fee, p.refunded, p.status]),
    );

  return (
    <div className="flex flex-col gap-5">
      {data && (
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {[
            ["Received", taka(data.sums.amount), "All payments matching these filters"],
            ["Refunded", taka(data.sums.refunded), "Sent back through the same gateway"],
            ["Net", taka(data.sums.amount - data.sums.refunded), "Received minus refunds"],
          ].map(([label, value, hint]) => (
            <div key={label} className="min-w-0 border bg-card p-3 sm:p-5">
              <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
              <p className="mt-1 truncate font-display text-lg sm:mt-2 sm:text-3xl">{value}</p>
              <p className="mt-1 hidden text-xs text-muted-foreground sm:block">{hint}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <form
          className="relative w-full max-w-sm"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(term.trim());
            setPage(1);
          }}
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Transaction ID or order ID"
            aria-label="Search transactions"
            className="h-11 w-full rounded-full border bg-background pl-11 pr-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>
        {[
          ["Status", status, setStatus, [["", "Any status"], ["paid", "Paid"], ["refunded", "Refunded"]]],
          ["Method", method, setMethod, [["", "Any method"], ["stripe", "Card (Stripe)"], ["sslcommerz", "SSLCommerz"]]],
        ].map(([label, value, set, options]) => (
          <select
            key={label as string}
            aria-label={label as string}
            value={value as string}
            onChange={(event) => {
              (set as (v: string) => void)(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-full border bg-background px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {(options as string[][]).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        ))}
      </div>

      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : data.items.length === 0 ? (
        status || method || search ? (
          <EmptyState icon={WalletCards} title="Nothing here" text="No payments match these filters." />
        ) : (
          <EmptyState icon={WalletCards} title="No transactions" text="Payments appear here once buyers pay. Every one is verified with the gateway first." />
        )
      ) : (
        <>
          <TableToolbar page={data.meta.page} limit={data.meta.limit} total={data.meta.total} noun="transactions" onExport={exportRows} />
          {/* below lg each payment is a card: who paid whom, the amount and the status, the rest in its drawer */}
          <ul className="flex flex-col divide-y border bg-card lg:hidden">
            {data.items.map((payment) => (
              <li key={payment._id}>
                <button type="button" onClick={() => setOpen(payment)} className="flex w-full flex-col gap-1 p-4 text-left hover:bg-soft">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-sm">{orderCode(payment.orderId)}</span>
                    <span className="font-semibold">{taka(payment.amount)}</span>
                  </span>
                  <span className="truncate text-sm text-muted-foreground">
                    {payment.order?.buyer.name} to {payment.order?.seller.businessName ?? payment.order?.seller.name} · {METHOD_LABEL[payment.method]}
                  </span>
                  <span className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                    {when(payment.createdAt)}
                    <StatusBadge tone={STATUS[payment.status].tone}>{STATUS[payment.status].label}</StatusBadge>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="scroll-shade-x hidden overflow-x-auto border bg-card lg:block">
            <table className="w-full min-w-[900px] text-left text-[15px]">
              <thead className="border-b text-sm text-muted-foreground">
                <tr>
                  {["Transaction", "Order", "Buyer", "Seller", "Method", "Amount", "Khayal fee", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.items.map((payment) => (
                  <tr key={payment._id} {...rowProps(() => setOpen(payment))}>
                    <td className="px-4 py-3">
                      <span className="block max-w-[11rem] truncate font-mono text-xs" title={payment.transactionId}>
                        {payment.transactionId}
                      </span>
                      <span className="block text-xs text-muted-foreground">{when(payment.createdAt)}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-sm">{orderCode(payment.orderId)}</td>
                    <td className="px-4 py-3">{payment.order?.buyer.name}</td>
                    <td className="px-4 py-3">{payment.order?.seller.businessName ?? payment.order?.seller.name}</td>
                    <td className="px-4 py-3">{METHOD_LABEL[payment.method]}</td>
                    <td className="px-4 py-3">
                      {taka(payment.amount)}
                      {payment.refunded > 0 && <span className="block text-xs text-muted-foreground">{taka(payment.refunded)} refunded</span>}
                    </td>
                    <td className="px-4 py-3">{payment.order ? taka(payment.order.fee) : "-"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge tone={STATUS[payment.status].tone}>{STATUS[payment.status].label}</StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {data && data.meta.totalPages > 1 && <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />}

      <DetailSheet open={Boolean(open)} onOpenChange={(next) => !next && setOpen(null)} title={open ? taka(open.amount) : ""} description={open ? `Transaction for order ${orderCode(open.orderId)}` : undefined}>
        {open && (
          <>
            <DetailList
              rows={[
                ["Transaction ID", <span key="t" className="break-all font-mono text-xs">{open.transactionId}</span>],
                ["Gateway reference", <span key="g" className="break-all font-mono text-xs">{open.gatewayRef ?? "-"}</span>],
                ["Paid on", when(open.createdAt)],
                ["Method", METHOD_LABEL[open.method]],
                ["Work", open.order?.listing.title ?? "-"],
                ["Buyer", open.order?.buyer.name ?? "-"],
                ["Studio", open.order?.seller.businessName ?? open.order?.seller.name ?? "-"],
                ["Amount", taka(open.amount)],
                ["Khayal fee", open.order ? taka(open.order.fee) : "-"],
                ["Seller receives, with delivery", open.order ? taka(open.order.sellerEarning) : "-"],
                ["Refunded", taka(open.refunded)],
              ]}
            />
            {open.refunds.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-semibold">Refunds</p>
                <ul className="divide-y border-y text-sm">
                  {open.refunds.map((refund) => (
                    <li key={refund.reference} className="flex justify-between gap-3 py-2">
                      <span>
                        <span className="font-mono">{refund.reference}</span>
                        <span className="block text-xs text-muted-foreground">
                          {when(refund.at)} · {refund.reason.replace(/_/g, " ")}
                        </span>
                      </span>
                      <span>{taka(refund.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link href={`/dashboard/admin/orders?order=${open.orderId}`} className={cn("w-fit rounded-full border px-4 py-2 text-sm hover:bg-soft")}>
              Open the order
            </Link>
          </>
        )}
      </DetailSheet>
    </div>
  );
}
