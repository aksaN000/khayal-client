import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import FollowButton from "@/components/community/FollowButton";
import ProfilePosts from "@/components/community/ProfilePosts";
import ReportDialog from "@/components/community/ReportDialog";
import { ApiError } from "@/lib/api";
import type { PublicProfile } from "@/lib/community";
import { serverFetch } from "@/lib/server-api";
import { initials } from "@/lib/utils";

const getProfile = cache(async (id: string) => {
  try {
    return await serverFetch<PublicProfile>(`/users/${id}/public`);
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const profile = await getProfile((await params).id);
  return profile ? { title: profile.name, description: profile.bio ?? `${profile.name} on Khayal` } : { title: "Not found" };
}

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getProfile(id);
  if (!profile) notFound();
  if (profile.isArtist) redirect(`/artists/${id}?tab=studio`);
  const joined = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(profile.createdAt));

  return (
    <div className="mx-auto flex max-w-[1000px] flex-col gap-10 px-5 pb-24 pt-12 sm:px-8">
      <header className="flex flex-wrap items-center gap-6">
        <span className="relative flex size-24 items-center justify-center overflow-hidden rounded-full bg-soft text-2xl font-semibold">
          {profile.image ? <Image src={profile.image} alt="" fill sizes="96px" className="object-cover" /> : initials(profile.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl">{profile.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
            <span>Member since {joined}</span>
            {profile.city && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden /> {profile.city}
              </span>
            )}
            <span>
              {profile.followerCount} follower{profile.followerCount === 1 ? "" : "s"} · following {profile.followingCount}
            </span>
          </p>
          {profile.bio && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{profile.bio}</p>}
        </div>
        <div className="flex items-center gap-4">
          <FollowButton userId={profile._id} following={profile.following} />
          <ReportDialog targetType="user" targetId={profile._id} ownerId={profile._id} />
        </div>
      </header>
      <section className="flex flex-col gap-6 border-t pt-8">
        <h2 className="text-3xl">Shared work</h2>
        <ProfilePosts authorId={profile._id} emptyText={`${profile.name} has not shared anything yet.`} />
      </section>
    </div>
  );
}
