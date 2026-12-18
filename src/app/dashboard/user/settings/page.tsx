import type { Metadata } from "next";
import SettingsView, { type SettingsUser } from "@/components/dashboard/SettingsView";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const me = await serverFetch<SettingsUser>("/users/me");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Settings" description="Privacy, notifications, blocked accounts and your account." />
      <SettingsView me={me} shopOwner={false} />
    </div>
  );
}
