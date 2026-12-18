import type { Metadata } from "next";
import Link from "next/link";
import ProfileForm, { type Profile } from "@/components/dashboard/forms/ProfileForm";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Studio profile" };

export default async function ProfilePage() {
  const profile = await serverFetch<Profile & { _id: string }>("/users/me");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Studio profile" description="How collectors see you and your studio.">
        <Link href={`/artists/${profile._id}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          View your studio page
        </Link>
      </PageTitle>
      <ProfileForm profile={profile} artist />
    </div>
  );
}
