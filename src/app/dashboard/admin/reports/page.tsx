import type { Metadata } from "next";
import AdminReports from "@/components/dashboard/admin/AdminReports";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Reports" description="Posts, comments, works and profiles that people reported. Hide the content, ban the account, or dismiss the report." />
      <AdminReports />
    </div>
  );
}
