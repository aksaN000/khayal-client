import type { Metadata } from "next";
import { Suspense } from "react";
import { currentUser } from "@/lib/require-role";
import SuccessView from "./SuccessView";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

export default async function SuccessPage() {
  await currentUser("/dashboard/user/orders");
  return (
    <div className="px-5 sm:px-8">
      <Suspense>
        <SuccessView />
      </Suspense>
    </div>
  );
}
