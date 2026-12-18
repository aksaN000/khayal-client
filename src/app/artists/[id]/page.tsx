import { BadgeCheck, MapPin, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ArtworkCard from "@/components/art/ArtworkCard";
import type { ArtistSummary } from "@/components/home/Sections";
import Pagination from "@/components/Pagination";
import ReviewCard, { Stars } from "@/components/reviews/ReviewCard";
import FollowButton from "@/components/community/FollowButton";
import BlockButton from "@/components/community/BlockButton";
import FollowLists from "@/components/community/FollowLists";
import ProfilePosts from "@/components/community/ProfilePosts";
import ReportDialog from "@/components/community/ReportDialog";
import { apiFetch } from "@/lib/api";
import type { PublicProfile } from "@/lib/community";
import { serverFetch } from "@/lib/server-api";
import type { Review } from "@/lib/order";
import type { Listing, Page } from "@/lib/listing";
import { cn, initials } from "@/lib/utils";

type Artist = ArtistSummary & { coverImage?: string | null; businessDescription?: string | null; portfolioUrl?: string | null; createdAt: string };

const getArtist = cache((id: string) => apiFetch<Artist>(`/artists/${id}`).catch(() => null));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const artist = await getArtist((await params).id);
  if (!artist) return { title: "Artist not found" };
  return { title: artist.businessName ?? artist.name, description: artist.bio ?? undefined };
}

const TABS = [
  { key: "works", label: "Works" },
  { key: "studio", label: "Studio" },
  { key: "sold", label: "Sold out" },
  { key: "reviews", label: "Reviews" },
] as const;

type ReviewPage = Page<Review> & { summary: { count: number; average: number | null; breakdown: { rating: number; n: number }[] } };

export default async function ArtistPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; page?: string; stars?: string }> }) {
  const { id } = await params;
  const { tab = "works", page = "1", stars } = await searchParams;
  const artist = await getArtist(id);
  if (!artist) notFound();

  const active = tab === "sold" ? "sold" : tab === "reviews" ? "reviews" : tab === "studio" ? "studio" : "works";
  const profile = await serverFetch<PublicProfile>(`/users/${artist._id}/public`).catch(() => null);
  const starFilter = Number(stars) >= 1 && Number(stars) <= 5 ? Number(stars) : null;
  const [works, reviews] = await Promise.all([
    active === "reviews" || active === "studio"
      ? null
      : apiFetch<Page<Listing>>(`/listings?seller=${artist._id}&limit=12&page=${Number(page) || 1}${active === "sold" ? "&status=sold" : ""}`).catch(() => null),
    apiFetch<ReviewPage>(`/reviews/artist/${artist._id}?limit=10&page=${active === "reviews" ? Number(page) || 1 : 1}${starFilter ? `&rating=${starFilter}` : ""}`).catch(() => null),
  ]);
  const reviewHref = (next: { stars?: number | null; page?: number }) =>
    `/artists/${artist._id}?${new URLSearchParams({ tab: "reviews", ...(next.stars ? { stars: String(next.stars) } : {}), ...(next.page && next.page > 1 ? { page: String(next.page) } : {}) })}`;
  const name = artist.businessName ?? artist.name;
  const cover = artist.coverImage ?? artist.cover;
  const joined = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(artist.createdAt));

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-10 sm:px-8">
      <section className="relative mt-8 h-56 overflow-hidden bg-mat sm:h-72">
        {cover && <Image src={cover} alt="" fill priority sizes="100vw" className="object-cover opacity-80 blur-[2px] saturate-75" />}
        <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
      </section>

      <section className="relative -mt-16 grid gap-10 pb-14 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-5">
          <span className="relative flex size-32 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-soft text-3xl font-semibold">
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
              {artist.businessName && artist.businessName !== artist.name && (
                <Link href={`/people/${artist._id}`} className="text-foreground underline-offset-4 hover:underline">
                  Run by {artist.name}
                </Link>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-4">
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
        <div className="self-end lg:pb-2">
          <h2 className="eyebrow font-sans text-xs font-semibold text-muted-foreground">About the studio</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{artist.businessDescription ?? artist.bio ?? "This studio has not written about itself yet."}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            {profile?.isYou ? (
              <Link href="/dashboard/seller/studio" className="flex h-11 items-center gap-2 rounded-full border bg-card px-5 font-medium hover:bg-soft">
                <PenLine className="size-4" aria-hidden /> Edit studio
              </Link>
            ) : (
              <>
                <FollowButton userId={artist._id} following={profile?.following ?? false} />
                <ReportDialog targetType="user" targetId={artist._id} ownerId={artist._id} label="Report studio" />
                <BlockButton userId={artist._id} name={name} blocked={Boolean(profile?.blockedByYou)} />
              </>
            )}
          </div>
          {artist.portfolioUrl && (
            <a href={artist.portfolioUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
              Portfolio
            </a>
          )}
        </div>
      </section>

      <nav aria-label="Studio sections" className="flex gap-7 border-b">
        {TABS.map((item) => (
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
            {item.key === "studio" ? "" : ` (${item.key === "works" ? artist.availableCount : item.key === "sold" ? artist.soldCount : (reviews?.summary.count ?? 0)})`}
          </Link>
        ))}
      </nav>

      {active === "studio" ? (
        <section className="py-12">
          <ProfilePosts authorId={artist._id} as="studio" emptyText={`${name} has not shared any studio posts yet.`} />
        </section>
      ) : active === "reviews" ? (
        <section id="reviews" className="grid gap-10 py-12 lg:grid-cols-[280px_1fr]">
          <div className="flex flex-col gap-4">
            <p className="font-display text-6xl leading-none">{reviews?.summary.average ? reviews.summary.average.toFixed(1) : "New"}</p>
            {reviews?.summary.average && <Stars rating={Math.round(reviews.summary.average)} size="md" />}
            <p className="text-sm text-muted-foreground">
              {reviews?.summary.count
                ? `From ${reviews.summary.count} collector${reviews.summary.count === 1 ? "" : "s"} who received their work`
                : "No reviews yet. Only buyers whose work was delivered can review."}
            </p>
            <ul className="flex flex-col gap-1.5 text-sm">
              {reviews?.summary.breakdown.map((row) => (
                <li key={row.rating}>
                  <Link
                    href={reviewHref({ stars: starFilter === row.rating ? null : row.rating })}
                    aria-current={starFilter === row.rating ? "true" : undefined}
                    className={cn("flex items-center gap-3 rounded px-1 py-0.5 hover:bg-soft", starFilter === row.rating && "bg-soft font-semibold")}
                  >
                    <span className="w-12 shrink-0">{row.rating} star</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-soft">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${reviews.summary.count ? (row.n / reviews.summary.count) * 100 : 0}%` }} />
                    </span>
                    <span className="w-6 shrink-0 text-right text-muted-foreground">{row.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {starFilter && (
              <Link href={reviewHref({})} className="text-sm font-semibold text-primary hover:underline">
                Show all ratings
              </Link>
            )}
          </div>
          <div className="flex flex-col gap-4">
            {!reviews || reviews.items.length === 0 ? (
              <p className="bg-mat p-10 text-center text-muted-foreground">{starFilter ? `No ${starFilter} star reviews.` : "This studio has no reviews yet."}</p>
            ) : (
              <>
                {reviews.items.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
                <Pagination page={reviews.meta.page} pages={reviews.meta.totalPages} hrefFor={(p) => reviewHref({ stars: starFilter, page: p })} />
              </>
            )}
          </div>
        </section>
      ) : (
      <section className="py-12">
        {!works || works.items.length === 0 ? (
          <p className="bg-mat p-10 text-center text-muted-foreground">
            {active === "sold" ? "No edition from this studio has been fully collected yet." : "This studio has no works on offer right now."}
          </p>
        ) : (
          <div className="flex flex-col gap-12">
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {works.items.map((work) => (
                <ArtworkCard key={work._id} listing={work} />
              ))}
            </div>
            <Pagination
              page={works.meta.page}
              pages={works.meta.totalPages}
              hrefFor={(p) => `/artists/${artist._id}?${new URLSearchParams({ ...(active === "sold" ? { tab: "sold" } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`}
            />
          </div>
        )}
      </section>
      )}
    </div>
  );
}
