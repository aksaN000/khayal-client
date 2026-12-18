import type { Metadata } from "next";
import Link from "next/link";
import ProfileForm, { type Profile } from "@/components/dashboard/forms/ProfileForm";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const profile = await serverFetch<Profile>("/users/me");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="My profile" description="You as an artist: your photo, your story and your personal posts. Your studio has its own page.">
        <Link href={`/people/${profile._id}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          View my profile
        </Link>
      </PageTitle>
      <ProfileForm profile={profile} />
    </div>
  );
}
