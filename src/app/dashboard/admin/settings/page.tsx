import type { Metadata } from "next";
import AdminSettings from "@/components/dashboard/admin/AdminSettings";
import { PageTitle } from "@/components/dashboard/ui";
import { currentUser } from "@/lib/require-role";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const user = await currentUser("/dashboard/admin/settings");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Settings" description="Your own admin account." />
      <AdminSettings email={user.email} />
    </div>
  );
}
