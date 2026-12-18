import type { Metadata } from "next";
import ProfileForm, { type Profile } from "@/components/dashboard/forms/ProfileForm";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await serverFetch<Profile & { _id: string }>("/users/me");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Your profile" description="Your details for delivery and your public profile.">
        
      </PageTitle>
      <ProfileForm profile={profile}  />
    </div>
  );
}
