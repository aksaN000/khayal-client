import { ArrowRight, BadgeCheck, Brush, MapPin, PenLine, Store } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import ArtworkCard from "@/components/art/ArtworkCard";
import FollowButton from "@/components/community/FollowButton";
import CommissionButton from "@/components/messages/CommissionButton";
import MessageButton from "@/components/messages/MessageButton";
import BlockButton from "@/components/community/BlockButton";
import FollowLists from "@/components/community/FollowLists";
import ProfilePosts from "@/components/community/ProfilePosts";
import ProfileExtras from "@/components/artist/ProfileExtras";
import ReportDialog from "@/components/community/ReportDialog";
import ShopSections from "@/components/artist/ShopSections";
import { ApiError, apiFetch } from "@/lib/api";
import type { PublicProfile } from "@/lib/community";
import type { Listing, Page } from "@/lib/listing";
import { serverFetch } from "@/lib/server-api";
import { cn, initials } from "@/lib/utils";
import ClampText from "@/components/ui/clamp-text";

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
  return profile ? { title: profile.name, description: profile.bio ?? `${profile.name} on Khayal`, ...(profile.noIndex ? { robots: { index: false, follow: false } } : {}) } : { title: "Not found" };
}

export default async function PersonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; page?: string; stars?: string }> }) {
  const { id } = await params;
  const { tab, page, stars } = await searchParams;
  const profile = await getProfile(id);
  if (!profile) notFound();
  // a studio is not a person: its page is the studio page, with its team, works and reviews
  if (profile.studio) permanentRedirect(`/artists/${id}`);
  const joined = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", month: "long", year: "numeric" }).format(new Date(profile.createdAt));
  const lists = (
    <FollowLists
      userId={profile._id}
      name={profile.name}
      followers={profile.followerCount}
      following={profile.followingCount}
      followersPublic={profile.followersPublic}
      followingPublic={profile.followingPublic}
      isYou={profile.isYou}
    />
  );
  const hiddenNote = profile.isYou && profile.hidden && (
    <p className="flex items-center gap-2 rounded-xl bg-soft px-4 py-3 text-sm">
      Your profile is hidden. Only you can see this page.
      <Link href={profile.hasShop ? "/dashboard/seller/settings" : "/dashboard/user/settings"} className="font-semibold text-primary hover:underline">
        Privacy settings
      </Link>
    </p>
  );
  const editHref = profile.hasShop ? "/dashboard/seller/profile" : "/dashboard/user/profile";
  const actions = profile.isYou ? (
    <div className="flex flex-wrap items-center gap-3">
      <Link href={editHref} className="flex h-11 items-center gap-2 rounded-full border bg-card px-5 font-semibold hover:bg-soft">
        <PenLine className="size-4" aria-hidden /> Edit profile
      </Link>
      {profile.hasShop && (
        <Link href="/dashboard/seller/studio" className="flex h-11 items-center gap-2 rounded-full border bg-card px-5 font-semibold hover:bg-soft">
          <Store className="size-4" aria-hidden /> Shop settings
        </Link>
      )}
    </div>
  ) : null;

  if (!profile.makesArt) {
    return (
      <div className="mx-auto flex max-w-[1000px] flex-col gap-10 2xl:max-w-[1120px] px-5 pb-24 pt-12 sm:px-8">
        {hiddenNote}
        <header className="flex flex-wrap items-center gap-6">
          <Avatar name={profile.name} image={profile.image} size={96} />
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl">{profile.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
              <span>Explorer since {joined}</span>
              {profile.city && <City city={profile.city} />}
            </p>
            <div className="mt-2">{lists}</div>
            {profile.bio && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{profile.bio}</p>}
          </div>
          {actions ?? (
            <div className="flex flex-wrap items-center gap-4">
              {!profile.blockedByYou && <FollowButton userId={profile._id} following={profile.following} name={profile.name} />}
              {!profile.blockedByYou && <MessageButton userId={profile._id} />}
              <ReportDialog targetType="user" targetId={profile._id} ownerId={profile._id} />
              <BlockButton userId={profile._id} name={profile.name} blocked={Boolean(profile.blockedByYou)} />
            </div>
          )}
        </header>
        <div className="flex flex-col gap-3 border-t pt-8 text-muted-foreground">
          <p>{profile.isYou ? "You explore, appreciate and collect art on Khayal." : `${profile.name} explores, appreciates and collects art on Khayal.`}</p>
          {profile.isYou && (
            <p className="text-sm">
              Do you make art?{" "}
              <Link href="/dashboard/user/profile" className="font-semibold text-primary hover:underline">
                Switch on &ldquo;I make art&rdquo;
              </Link>{" "}
              to share your work here.
            </p>
          )}
        </div>
        <ProfileExtras id={profile._id} />
      </div>
    );
  }

  const ownShop = profile.hasShop && !profile.hasStudio;
  const shop = ownShop
    ? await apiFetch<{ availableCount: number; soldCount: number; collectedCount?: number; rating: number | null; reviewCount: number }>(`/artists/${profile._id}`).catch(() => null)
    : null;
  const active = ownShop && (tab === "works" || tab === "sold" || tab === "reviews") ? tab : profile.hasShop && tab === "works" ? "works" : "posts";
  const works = active === "works" && !ownShop ? await apiFetch<Page<Listing>>(`/listings?seller=${profile._id}&limit=8`).catch(() => null) : null;
  const tabs = ownShop
    ? [
        { key: "posts", label: "Posts", href: `/people/${profile._id}` },
        { key: "works", label: `Works (${shop?.availableCount ?? 0})`, href: `/people/${profile._id}?tab=works` },
        { key: "sold", label: `Sold out (${shop?.soldCount ?? 0})`, href: `/people/${profile._id}?tab=sold`, count: shop?.soldCount ?? 0 },
        { key: "reviews", label: `Reviews (${shop?.reviewCount ?? 0})`, href: `/people/${profile._id}?tab=reviews`, count: shop?.reviewCount ?? 0 },
      ].filter((item) => (item.count ?? 1) > 0 || item.key === tab)
    : [
    { key: "posts", label: "Posts", href: `/people/${profile._id}` },
        ...(profile.hasShop ? [{ key: "works", label: "Shop", href: `/people/${profile._id}?tab=works` }] : []),
      ];

  return (
    <div className="mx-auto page-width px-5 pb-16 sm:px-8">
      {hiddenNote && <div className="mt-6">{hiddenNote}</div>}
      {profile.coverImage ? (
        <section className="relative mt-4 h-32 overflow-hidden bg-mat sm:mt-8 sm:h-60">
          <Image src={profile.coverImage} alt="" fill priority sizes="100vw" className="object-cover opacity-85 saturate-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
        </section>
      ) : (
        <div className="mt-4 h-20 border-b bg-soft/60 sm:mt-8 sm:h-24" aria-hidden />
      )}

      {/* On phones both columns flatten into one list so Follow and Message sit right under the stats, before the long bio. */}
      <section className="relative -mt-12 grid gap-4 pb-10 sm:-mt-14 sm:gap-5 sm:pb-12 lg:grid-cols-[1fr_1.2fr] lg:gap-10">
        <div className="flex flex-col gap-5 max-lg:contents">
          <span className="w-fit rounded-full border-4 border-background max-sm:[&>span]:size-[88px]! max-sm:[&>span]:text-2xl!">
            <Avatar name={profile.name} image={profile.image} size={120} />
          </span>
          <div>
            <h1 className="flex items-center gap-2 text-5xl leading-tight">
              {profile.name}
              {profile.isArtist && <BadgeCheck className="size-7 shrink-0 text-primary" aria-label="Verified artist" />}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                {profile.isArtist ? (
                  <>
                    <BadgeCheck className="size-4 text-primary" aria-hidden /> Verified artist: ID and own work checked
                  </>
                ) : (
                  <>
                    <Brush className="size-4" aria-hidden /> Artist
                  </>
                )}
              </span>
              {profile.city && <City city={profile.city} />}
              <span>On Khayal since {joined}</span>
            </p>
          </div>
          {lists}
          {shop && (
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span>
                <b className="text-foreground">{shop.availableCount}</b> {shop.availableCount === 1 ? "work" : "works"} available
              </span>
              <span>
                <b className="text-foreground">{shop.collectedCount ?? shop.soldCount}</b> collected from the shop
              </span>
              <span>{shop.rating ? `${shop.rating.toFixed(1)} ★ from ${shop.reviewCount} review${shop.reviewCount === 1 ? "" : "s"}` : "No reviews yet"}</span>
            </p>
          )}
        </div>
        <div className="flex flex-col gap-5 self-end max-lg:contents lg:mt-20 lg:pb-2">
          <div className="max-lg:order-2 max-lg:mt-2">
            <h2 className="eyebrow font-sans text-xs font-semibold text-muted-foreground">About the artist</h2>
            <ClampText className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{profile.bio ?? (profile.isYou ? "Add a few lines about your work in Edit profile." : `${profile.name} has not written about their work yet.`)}</ClampText>
            {profile.commissions && (
              <p className="mt-3 flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                <span>
                  <span className="font-semibold">Open for custom pieces.</span> {profile.commissions.note}
                </span>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4 max-lg:order-1">
            {actions ?? (!profile.blockedByYou && <FollowButton userId={profile._id} following={profile.following} name={profile.name} />)}
            {!actions && !profile.isYou && !profile.blockedByYou && <MessageButton userId={profile._id} />}
            {!actions && !profile.isYou && !profile.blockedByYou && profile.commissions && <CommissionButton userId={profile._id} name={profile.name} note={profile.commissions.note} />}
            {profile.portfolioUrl && (
              <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Portfolio
              </a>
            )}
            {!profile.isYou && <ReportDialog targetType="user" targetId={profile._id} ownerId={profile._id} />}
            {!profile.isYou && <BlockButton userId={profile._id} name={profile.name} blocked={Boolean(profile.blockedByYou)} />}
          </div>
          {profile.studios?.map((studio) => (
            <Link key={studio._id} href={`/artists/${studio._id}`} className="group flex items-center gap-4 border bg-card p-4 transition-colors hover:border-primary/50 max-lg:order-3">
              <Store className="size-5 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 flex-1 text-sm text-muted-foreground">
                <span className="block font-semibold text-foreground">{studio.owner ? `Runs ${studio.name}` : `${studio.roleName} at ${studio.name}`}</span>
                The studio&apos;s works, sold out editions and reviews live on its page.
              </span>
              <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
        </div>
      </section>

      <div className="pb-10 sm:pb-12">
        <ProfileExtras id={profile._id} credits={profile.credits} />
      </div>

      <nav aria-label="Profile sections" className="flex gap-5 overflow-x-auto whitespace-nowrap border-b sm:gap-7">
        {tabs.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            aria-current={active === item.key ? "page" : undefined}
            className={cn("-mb-px border-b-2 pb-3 text-[15px]", active === item.key ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <section className="py-8 sm:py-12">
        {active === "posts" ? (
          <ProfilePosts authorId={profile._id} as="self" emptyText={`${profile.name} has not shared anything yet.`} />
        ) : ownShop ? (
          <ShopSections sellerId={profile._id} basePath={`/people/${profile._id}`} active={active as "works" | "sold" | "reviews"} page={Number(page) || 1} stars={stars} who={profile.name} />
        ) : !works || works.items.length === 0 ? (
          <p className="bg-mat p-10 text-center text-muted-foreground">No works available right now.</p>
        ) : (
          <div className="flex flex-col gap-10">
            <p className="-mt-4 text-sm text-muted-foreground">Offered by {profile.businessName}. Each listing says who made the original.</p>
            <div className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-14 md:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5">
              {works.items.map((work) => (
                <ArtworkCard key={work._id} listing={work} />
              ))}
            </div>
            {works.meta.total > works.items.length && (
              <Link href={`/artists/${profile._id}`} className="mx-auto rounded-full border px-6 py-2.5 text-sm font-semibold hover:bg-soft">
                See all {works.meta.total} works at {profile.businessName}
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function Avatar({ name, image, size }: { name: string; image: string | null; size: number }) {
  return (
    <span className="relative flex items-center justify-center overflow-hidden rounded-full bg-soft font-semibold" style={{ width: size, height: size, fontSize: size * 0.3 }}>
      {image ? <Image src={image} alt="" fill sizes={`${size}px`} className="object-cover" /> : initials(name)}
    </span>
  );
}

function City({ city }: { city: string }) {
  return (
    <span className="flex items-center gap-1">
      <MapPin className="size-3.5" aria-hidden /> {city}
    </span>
  );
}
