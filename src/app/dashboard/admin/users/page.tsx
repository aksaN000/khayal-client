import type { Metadata } from "next";
import UsersTable from "@/components/dashboard/admin/UsersTable";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Users" description="Search everyone on Khayal. Verify artists, open or close shops, and suspend accounts that break the rules." />
      <UsersTable />
    </div>
  );
}
