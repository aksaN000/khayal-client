import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/ui";
import OrdersTable from "@/components/orders/OrdersTable";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Orders" description="Every order on Khayal. Open one to see its timeline, refund it, or decide on a reported problem." />
      <Suspense fallback={<div className="h-64 animate-pulse bg-soft" />}>
        <OrdersTable side="admin" />
      </Suspense>
    </div>
  );
}
