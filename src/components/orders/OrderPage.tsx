"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageTitle } from "@/components/dashboard/ui";
import { type Order, orderCode } from "@/lib/order";
import { useApiData } from "@/lib/use-api-data";
import OrderView from "./OrderView";

export default function OrderPage({ id, back }: { id: string; back: string }) {
  const { data, error, reload } = useApiData<Order>(`/orders/${id}`);
  return (
    <div className="flex flex-col gap-8">
      <Link href={back} className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> All orders
      </Link>
      {error ? (
        <p className="border border-destructive/40 p-6 text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-96 animate-pulse bg-soft" />
      ) : (
        <>
          <PageTitle title={data.listing.title} description={`Order ${orderCode(data._id)}`} />
          <div className="max-w-5xl border bg-card p-6 sm:p-8">
            <OrderView order={data} side={data.viewerSide ?? "buyer"} onChange={reload} />
          </div>
        </>
      )}
    </div>
  );
}
