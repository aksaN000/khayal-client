import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/ui";
import OrdersTable from "@/components/orders/OrdersTable";

export const metadata: Metadata = { title: "Studio orders" };

export default function StudioSalesPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Orders" description="Paid orders for the studio's works. Ship within 5 days, then follow each one to delivery." />
      <Suspense fallback={<div className="h-64 animate-pulse bg-soft" />}>
        <OrdersTable side="seller" />
      </Suspense>
    </div>
  );
}
