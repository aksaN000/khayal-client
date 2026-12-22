import { BadgeCheck, Search, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import FollowButton from "@/components/community/FollowButton";
import FollowerCount from "@/components/community/FollowerCount";
import SuggestedPanel, { type Suggestion } from "@/components/community/SuggestedPanel";
import { Face } from "@/components/community/PostCard";
import Pagination from "@/components/Pagination";
import { type PersonCard, personLabel } from "@/lib/community";
import type { Page } from "@/lib/listing";
import { getServerSession, serverFetch } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Artists and studios",
  description: "Find artists, hobbyists and studios on Khayal. Search by name, studio or city.",
};

const TYPES = [
  ["artists", "Artists"],
  ["studios", "Studios"],
  ["everyone", "Everyone"],
] as const;

const SORTS = [
  ["followers", "Most followed"],
  ["newest", "Newest"],
  ["name", "A to Z"],
] as const;

type Params = { q?: string; type?: string; sort?: string; verified?: string; page?: string };

export default async function ArtistsDirectory({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const type = TYPES.some(([value]) => value === params.type) ? (params.type as (typeof TYPES)[number][0]) : "artists";
  const sort = SORTS.some(([value]) => value === params.sort) ? (params.sort as (typeof SORTS)[number][0]) : "followers";
  const verified = params.verified === "1";
  const q = params.q?.trim().slice(0, 60) ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const query = new URLSearchParams({ type, sort, page: String(page), limit: "24", ...(q ? { q } : {}), ...(verified ? { verified: "1" } : {}) });
  const browsing = !q && type === "artists" && !verified && sort === "followers" && page === 1;
  const [data, session] = await Promise.all([serverFetch<Page<PersonCard>>(`/users/directory?${query}`).catch(() => null), getServerSession().catch(() => null)]);
  const suggested = browsing && session ? await serverFetch<Suggestion[]>("/follows/suggestions?limit=6").catch(() => []) : [];

  const href = (next: Partial<Params>) => {
    const merged = { q, type, sort, verified: verified ? "1" : "", ...next };
    const out = new URLSearchParams();
    if (merged.q) out.set("q", merged.q);
    if (merged.type && merged.type !== "artists") out.set("type", merged.type);
    if (merged.sort && merged.sort !== "followers") out.set("sort", merged.sort);
    if (merged.verified) out.set("verified", "1");
    if (merged.page && merged.page !== "1") out.set("page", merged.page);
    const text = out.toString();
    return text ? `/artists?${text}` : "/artists";
  };

  return (
    <div className="mx-auto flex page-width flex-col gap-8 px-5 pb-24 pt-8 sm:px-8 sm:pt-14">
      <header className="flex flex-col gap-3">
        <p className="eyebrow text-xs font-semibold text-muted-foreground">People of Khayal</p>
        <h1 className="text-5xl leading-tight sm:text-6xl">Artists and studios</h1>
        <p className="max-w-2xl text-[17px] text-muted-foreground">Painters, printmakers, weekend sketchers and the studios that offer their work. Follow the ones whose work stays with you.</p>
      </header>

      <SuggestedPanel people={suggested} />

      <form action="/artists" className="flex flex-col gap-4 border-y py-5 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by name, studio or city"
            aria-label="Search artists and studios"
            className="h-11 w-full rounded-full border border-foreground/35 bg-background pl-11 pr-4 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {type !== "artists" && <input type="hidden" name="type" value={type} />}
          {sort !== "followers" && <input type="hidden" name="sort" value={sort} />}
          {verified && <input type="hidden" name="verified" value="1" />}
        </label>
        <div className="chip-row scroll-shade-x items-center [--shade-base:var(--background)]">
          {TYPES.map(([value, label]) => (
            <Link
              key={value}
              href={href({ type: value, page: "1" })}
              aria-current={type === value ? "page" : undefined}
              className={cn("flex h-9 shrink-0 items-center rounded-full border px-4 text-sm", type === value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
            >
              {label}
            </Link>
          ))}
          <span className="mx-1 h-6 w-px bg-border" aria-hidden />
          <Link
            href={href({ verified: verified ? "" : "1", page: "1" })}
            aria-current={verified ? "true" : undefined}
            className={cn("flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm", verified ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
          >
            <BadgeCheck className="size-4" aria-hidden /> Verified only
          </Link>
          <span className="mx-1 h-6 w-px bg-border" aria-hidden />
          {SORTS.map(([value, label]) => (
            <Link key={value} href={href({ sort: value, page: "1" })} className={cn("flex h-9 shrink-0 items-center px-1.5 text-sm", sort === value ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {label}
            </Link>
          ))}
        </div>
      </form>

      {!data ? (
        <p className="bg-mat p-10 text-center text-muted-foreground">People could not be loaded. Please try again.</p>
      ) : data.items.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-2 bg-mat p-10 text-center">
          <h2 className="text-3xl">No one found</h2>
          <p className="text-sm text-muted-foreground">{q ? `Nobody matches “${q}”. Try another name or city.` : "Try another filter."}</p>
          {(q || verified || type !== "artists") && (
            <Link href="/artists" className="mt-3 inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">
              Clear search
            </Link>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {data.meta.total} {data.meta.total === 1 ? "person" : "people"}
            {q ? ` matching “${q}”` : ""}
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
            {data.items.map((person) => (
              <Card key={person._id} person={person} studio={type === "studios"} />
            ))}
          </div>
          <Pagination page={data.meta.page} pages={data.meta.totalPages} hrefFor={(p) => href({ page: String(p) })} />
        </>
      )}
    </div>
  );
}

function Card({ person, studio }: { person: PersonCard; studio: boolean }) {
  const asStudio = person.studio || (studio && person.hasShop && person.businessName);
  const link = asStudio ? `/artists/${person._id}` : `/people/${person._id}`;
  const title = asStudio ? person.businessName! : person.name;
  return (
    <article className="flex min-w-0 flex-col gap-4 border bg-card p-5 transition-colors hover:border-foreground/25">
      <div className="flex items-start gap-4">
        <Link href={link} tabIndex={-1} aria-hidden>
          <Face name={title} image={person.image} size={60} />
        </Link>
        <Link href={link} className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-[17px] font-semibold">
            <span className="truncate">{title}</span>
            {person.isArtist && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified" />}
          </span>
          <span className="block truncate text-sm text-muted-foreground">
            {asStudio ? (person.businessName === person.name ? "Studio" : `Studio run by ${person.name}`) : personLabel(person)}
            {person.city ? ` · ${person.city}` : ""}
          </span>
        </Link>
      </div>
      {person.bio && <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{person.bio}</p>}
      {/* Follow sits with the counts at the foot, so the name above gets the card's full width */}
      <div className="mt-auto flex items-center gap-4 text-xs text-muted-foreground">
        <FollowerCount userId={person._id} count={person.followerCount} />
        {person.hasShop && person.works > 0 && (
          <Link href={`/artists/${person._id}`} className="touch-hit flex items-center gap-1 hover:text-foreground">
            <Store className="size-3.5" aria-hidden /> {person.works} {person.works === 1 ? "work" : "works"} available
          </Link>
        )}
        {!person.isYou && (
          <span className="ml-auto">
            <FollowButton userId={person._id} following={person.following} size="sm" name={person.businessName ?? person.name} />
          </span>
        )}
      </div>
    </article>
  );
}
