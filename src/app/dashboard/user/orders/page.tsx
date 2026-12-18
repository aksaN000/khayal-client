import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/ui";
import OrdersTable from "@/components/orders/OrdersTable";

export const metadata: Metadata = { title: "My orders" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="My orders" description="Every work you collected, from payment to your wall. Click an order to follow it." />
      <Suspense fallback={<div className="h-64 animate-pulse bg-soft" />}>
        <OrdersTable side="buyer" fullPageBase="/dashboard/user/orders" />
      </Suspense>
    </div>
  );
}
