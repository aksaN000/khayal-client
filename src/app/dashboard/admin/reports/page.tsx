import type { Metadata } from "next";
import AdminReports from "@/components/dashboard/admin/AdminReports";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Reports" description="Posts, comments, works, profiles, collections and messages that people reported. Hide the content (and put it back if needed), ban the account, or dismiss the report." />
      <AdminReports />
    </div>
  );
}
