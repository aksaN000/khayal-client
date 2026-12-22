import { BadgeCheck, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { ArtistSummary } from "@/components/home/Sections";
import FollowButton from "@/components/community/FollowButton";
import CommissionButton from "@/components/messages/CommissionButton";
import MessageButton from "@/components/messages/MessageButton";
import ProfileExtras from "@/components/artist/ProfileExtras";
import ManageStudioLink from "@/components/dashboard/studio/ManageStudioLink";
import NotForMembers from "@/components/dashboard/studio/NotForMembers";
import StudioPeople from "@/components/artist/StudioPeople";
import BlockButton from "@/components/community/BlockButton";
import FollowLists from "@/components/community/FollowLists";
import ProfilePosts from "@/components/community/ProfilePosts";
import ShopSections from "@/components/artist/ShopSections";
import ReportDialog from "@/components/community/ReportDialog";
import { apiFetch } from "@/lib/api";
import type { PublicProfile } from "@/lib/community";
import { serverFetch } from "@/lib/server-api";
import { cn, initials } from "@/lib/utils";
import ClampText from "@/components/ui/clamp-text";

type Artist = ArtistSummary & { coverImage?: string | null; businessDescription?: string | null; portfolioUrl?: string | null; createdAt: string; noIndex?: boolean };

const getArtist = cache((id: string) => apiFetch<Artist>(`/artists/${id}`).catch(() => null));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const artist = await getArtist((await params).id);
  if (!artist) return { title: "Artist not found" };
  return { title: artist.businessName ?? artist.name, description: artist.bio ?? undefined, ...(artist.noIndex ? { robots: { index: false, follow: false } } : {}) };
}

const TABS = [
  { key: "works", label: "Works" },
  { key: "studio", label: "Studio" },
  { key: "sold", label: "Sold out" },
  { key: "reviews", label: "Reviews" },
] as const;

export default async function ArtistPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; page?: string; stars?: string }> }) {
  const { id } = await params;
  const { tab = "works", page = "1", stars } = await searchParams;
  const artist = await getArtist(id);
  if (!artist) notFound();
  if (!artist.businessName) redirect(`/people/${artist._id}${tab !== "works" && tab !== "studio" ? `?tab=${tab}` : ""}`);

  const active = tab === "sold" ? "sold" : tab === "reviews" ? "reviews" : tab === "studio" ? "studio" : "works";
  const profile = await serverFetch<PublicProfile>(`/users/${artist._id}/public`).catch(() => null);
  const name = artist.businessName ?? artist.name;
  const cover = artist.coverImage ?? artist.cover;
  const joined = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", month: "long", year: "numeric" }).format(new Date(artist.createdAt));

  return (
    <div className="mx-auto page-width px-5 pb-10 sm:px-8">
      <section className="relative mt-4 h-36 overflow-hidden bg-mat sm:mt-8 sm:h-72">
        {cover && <Image src={cover} alt="" fill priority sizes="100vw" className="object-cover opacity-85 saturate-75" />}
        <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
      </section>

      {/* On phones both columns flatten into one list so Follow and Message sit right under the numbers, before the long text. */}
      <section className="relative -mt-12 grid gap-4 pb-10 sm:-mt-16 sm:gap-5 sm:pb-14 lg:grid-cols-[1fr_1.2fr] lg:gap-10">
        <div className="flex flex-col gap-5 max-lg:contents">
          <span className="relative flex size-[88px] items-center justify-center overflow-hidden rounded-full border-4 border-background bg-soft text-2xl font-semibold sm:size-32 sm:text-3xl">
            {artist.image ? <Image src={artist.image} alt="" fill sizes="128px" className="object-cover" /> : initials(name)}
          </span>
          <div>
            <h1 className="text-5xl leading-tight">{name}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-primary" aria-hidden /> Verified studio: ID and own work checked
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden /> {artist.city ?? "Bangladesh"}
              </span>
              <span>On Khayal since {joined}</span>

            </p>
          </div>
          <div className="grid grid-cols-3 gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-10 sm:gap-y-4 max-sm:[&_.font-display]:text-2xl">
            <div>
              <span className="block text-sm text-muted-foreground">Works</span>
              <span className="block font-display text-3xl">{artist.availableCount}</span>
            </div>
            <div>
              <span className="block text-sm text-muted-foreground">Prints collected</span>
              <span className="block font-display text-3xl">{artist.collectedCount ?? artist.soldCount}</span>
            </div>
            {profile && (
              <FollowLists
                userId={profile._id}
                name={name}
                followers={profile.followerCount}
                following={profile.followingCount}
                followersPublic={profile.followersPublic}
                followingPublic={profile.followingPublic}
                isYou={profile.isYou}
                variant="stats"
              />
            )}
            <div>
              <span className="block text-sm text-muted-foreground">Rating</span>
              <span className="block font-display text-3xl">{artist.rating ? `${artist.rating.toFixed(1)} ★` : "New"}</span>
            </div>
          </div>
        </div>
        <div className="self-end max-lg:contents lg:mt-20 lg:pb-2">
          <div className="max-lg:order-2 max-lg:mt-2">
            <h2 className="eyebrow font-sans text-xs font-semibold text-muted-foreground">About the studio</h2>
            <ClampText className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{artist.businessDescription ?? artist.bio ?? "This studio has not written about itself yet."}</ClampText>
          </div>
          {artist.team && artist.team.length > 0 && (
            <div className="max-lg:order-3">
              <StudioPeople team={artist.team} studioName={name} />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-4 max-lg:order-1 lg:mt-5">
            <NotForMembers studioId={artist._id}>
              <FollowButton userId={artist._id} following={profile?.following ?? false} name={name} />
              {!profile?.blockedByYou && <MessageButton userId={artist._id} />}
              {!profile?.blockedByYou && !profile?.isYou && profile?.commissions && <CommissionButton userId={artist._id} name={name} note={profile.commissions.note} />}
            </NotForMembers>
            <ManageStudioLink studioId={artist._id} />
            <NotForMembers studioId={artist._id}>
              <ReportDialog targetType="user" targetId={artist._id} ownerId={artist._id} label="Report studio" />
              <BlockButton userId={artist._id} name={name} blocked={Boolean(profile?.blockedByYou)} />
            </NotForMembers>
          </div>
          {artist.portfolioUrl && (
            <a href={artist.portfolioUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline max-lg:order-3">
              Portfolio
            </a>
          )}
        </div>
      </section>

      <div className="pb-10 sm:pb-12">
        <ProfileExtras id={artist._id} credits={profile?.credits} />
      </div>

      <nav aria-label="Studio sections" className="scroll-shade-x flex gap-5 overflow-x-auto whitespace-nowrap border-b [--shade-base:var(--background)] sm:gap-7">
        {/* Sold out and Reviews only show once there is something in them (or when opened by link). */}
        {TABS.filter((item) => active === item.key || (item.key === "sold" ? artist.soldCount > 0 : item.key === "reviews" ? (artist.reviewCount ?? 0) > 0 : true)).map((item) => (
          <Link
            key={item.key}
            href={item.key === "works" ? `/artists/${artist._id}` : `/artists/${artist._id}?tab=${item.key}`}
            aria-current={active === item.key ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 pb-3 text-[15px] transition-colors",
              active === item.key ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
            {item.key === "studio" ? "" : ` (${item.key === "works" ? artist.availableCount : item.key === "sold" ? artist.soldCount : (artist.reviewCount ?? 0)})`}
          </Link>
        ))}
      </nav>

      {active === "studio" ? (
        <section className="py-8 sm:py-12">
          <ProfilePosts authorId={artist._id} as="studio" emptyText={`${name} has not shared any studio posts yet.`} />
        </section>
      ) : (
        <ShopSections sellerId={artist._id} basePath={`/artists/${artist._id}`} active={active} page={Number(page) || 1} stars={stars} who="This studio" />
      )}
    </div>
  );
}
