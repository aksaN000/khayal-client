import type { Metadata } from "next";
import Transactions from "@/components/dashboard/admin/Transactions";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Transactions" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Transactions" description="Every payment verified with Stripe or SSLCommerz, with Khayal fees and refunds." />
      <Transactions />
    </div>
  );
}
