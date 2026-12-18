import type { Metadata } from "next";
import { Suspense } from "react";
import AdminWorks from "@/components/dashboard/admin/AdminWorks";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Works" };

export default function AdminListingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Works" description="Review new works, feature the best on the home page, and remove anything that breaks the rules." />
      <Suspense>
        <AdminWorks />
      </Suspense>
    </div>
  );
}
