import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/ui";
import OrdersTable from "@/components/orders/OrdersTable";

export const metadata: Metadata = { title: "Sales" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Sales" description="Paid orders for your works. Ship within 5 days, then follow each one to delivery." />
      <Suspense fallback={<div className="h-64 animate-pulse bg-soft" />}>
        <OrdersTable side="seller" />
      </Suspense>
    </div>
  );
}
