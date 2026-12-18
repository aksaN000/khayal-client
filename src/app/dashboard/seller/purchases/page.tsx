import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/ui";
import OrdersTable from "@/components/orders/OrdersTable";

export const metadata: Metadata = { title: "My purchases" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="My purchases" description="Works you collected from other studios." />
      <Suspense fallback={<div className="h-64 animate-pulse bg-soft" />}>
        <OrdersTable side="buyer" fullPageBase="/dashboard/user/orders" />
      </Suspense>
    </div>
  );
}
