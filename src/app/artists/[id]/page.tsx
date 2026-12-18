import { BadgeCheck, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ArtworkCard from "@/components/art/ArtworkCard";
import type { ArtistSummary } from "@/components/home/Sections";
import Pagination from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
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
  { key: "sold", label: "Collected" },
] as const;

export default async function ArtistPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; page?: string }> }) {
  const { id } = await params;
  const { tab = "works", page = "1" } = await searchParams;
  const artist = await getArtist(id);
  if (!artist) notFound();

  const active = tab === "sold" ? "sold" : "works";
  const works = await apiFetch<Page<Listing>>(
    `/listings?seller=${artist._id}&limit=12&page=${Number(page) || 1}${active === "sold" ? "&status=sold" : ""}`,
  ).catch(() => null);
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
            </p>
          </div>
          <dl className="flex gap-10">
            <div>
              <dt className="text-sm text-muted-foreground">Works</dt>
              <dd className="font-display text-3xl">{artist.availableCount}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Collected</dt>
              <dd className="font-display text-3xl">{artist.soldCount}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Rating</dt>
              <dd className="font-display text-3xl">{artist.rating ? `${artist.rating.toFixed(1)} ★` : "New"}</dd>
            </div>
          </dl>
        </div>
        <div className="self-end lg:pb-2">
          <h2 className="eyebrow font-sans text-xs font-semibold text-muted-foreground">About the studio</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{artist.bio ?? artist.businessDescription ?? "This studio has not written about itself yet."}</p>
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
            {item.label} {item.key === "works" ? `(${artist.availableCount})` : `(${artist.soldCount})`}
          </Link>
        ))}
      </nav>

      <section className="py-12">
        {!works || works.items.length === 0 ? (
          <p className="bg-mat p-10 text-center text-muted-foreground">
            {active === "sold" ? "No works from this studio have been collected yet." : "This studio has no works on offer right now."}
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
    </div>
  );
}
