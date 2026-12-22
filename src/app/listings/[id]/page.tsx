import { ExternalLink, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import MakingOf from "@/components/art/MakingOf";
import type { Post } from "@/lib/community";
import { cache } from "react";
import ArtworkCard from "@/components/art/ArtworkCard";
import ArtworkViewer from "@/components/art/ArtworkViewer";
import ViewBeacon from "@/components/art/ViewBeacon";
import WorkConversation from "@/components/community/WorkConversation";
import WorkActions from "@/components/art/WorkActions";
import AskRubaiAbout from "@/components/rubai/AskRubaiAbout";
import RubaiSees from "@/components/rubai/RubaiSees";
import { ApiError, apiFetch } from "@/lib/api";
import { afterArtist, artistOf, bylineOf, CONDITION_LABEL, heldBy, type Listing, type Page, sizeLabel, taka, availabilityLabel, sellerKind } from "@/lib/listing";
import { serverFetch } from "@/lib/server-api";
import { initials } from "@/lib/utils";

const PLATFORM_FEE = 0.12;

const missing = (error: unknown) => error instanceof ApiError && (error.status === 404 || error.status === 400);

// read fresh every time: a cached copy outlives the work going back to review or being taken down (the API's 404
// never replaces it), and would keep offering "Collect" for a work that is no longer on view
const getListing = cache(async (id: string) => {
  try {
    return await apiFetch<Listing>(`/listings/${id}`, { cache: "no-store", next: undefined });
  } catch (error) {
    if (!missing(error)) throw error;
  }
  try {
    // signed in, the owner or a studio member may preview a work that is not public; signed out this is the same read, fresh
    return await serverFetch<Listing>(`/listings/${id}`, { cache: "no-store", next: undefined });
  } catch (error) {
    if (missing(error)) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const listing = await getListing((await params).id);
  if (!listing) return { title: "Work not found" };
  return {
    title: listing.original ? `${listing.title}, print after ${listing.original.artist}` : `${listing.title} by ${artistOf(listing)}`,
    description: listing.description.slice(0, 160),
    openGraph: { images: listing.images[0] ? [{ url: listing.images[0].url }] : [] },
  };
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-6 border-b py-3 text-[15px]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

// rows of four, with a fifth work only where the grid has a fifth column (very wide screens)
const rowItem = (index: number) => (index === 4 ? "hidden 3xl:block" : undefined);

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getListing(id);
  if (!listing) notFound();

  const [fromStudio, alike, story] = await Promise.all([
    apiFetch<Page<Listing>>(`/listings?seller=${listing.sellerId}&exclude=${listing._id}&limit=5`).catch(() => null),
    apiFetch<{ items: Listing[]; basis: "look" | "category" }>(`/listings/${listing._id}/similar`).catch(() => null),
    apiFetch<Post[]>(`/posts/about/${listing._id}`).catch(() => [] as Post[]),
  ]);

  const studioIds = new Set(fromStudio?.items.map((item) => item._id));
  const alikeItems = (alike?.items ?? []).filter((item) => !studioIds.has(item._id)).slice(0, 5);
  const capital = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
  const sold = listing.status === "sold";
  const live = listing.status === "approved" || (listing.status === "reserved" && Boolean(listing.madeFor?.you));
  const studio = listing.seller.businessName ?? listing.seller.name;
  const kind = sellerKind(listing.seller);
  const original = listing.original;

  return (
    <div className="mx-auto page-width px-5 pb-10 sm:px-8">
      <nav aria-label="Breadcrumb" className="touch-hits flex flex-wrap gap-2 pb-4 pt-6 text-sm text-muted-foreground sm:pb-8 sm:pt-10">
        <Link href="/listings" className="hover:text-foreground">
          The collection
        </Link>
        <span aria-hidden>·</span>
        <Link href={`/listings?category=${listing.category.slug}`} className="hover:text-foreground">
          {listing.category.name}
        </Link>
        <span aria-hidden className="max-sm:hidden">·</span>
        <span className="text-foreground max-sm:hidden">{listing.title}</span>
      </nav>

      {/* a reserved custom piece has its own note further down, so this box is for works waiting or turned down */}
      {(listing.status === "pending" || listing.status === "rejected") && (
        <div className="mb-8 border border-dashed p-5 text-sm">
          {listing.status === "pending" && "This work is waiting for review. Only you and our team can see it."}
          {listing.status === "rejected" && `This work was not approved: ${listing.rejectionReason ?? "no reason given"}.`}
        </div>
      )}

      <div className="grid gap-8 pb-12 sm:gap-12 sm:pb-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <div className="md:sticky md:top-24 md:self-start">
          <ArtworkViewer
            images={listing.images}
            work={{ title: listing.title, artist: artistOf(listing), widthCm: listing.widthCm, heightCm: listing.heightCm, framed: listing.framed, medium: listing.medium, colours: listing.colours }}
          />
        </div>

        <div className="flex flex-col gap-5 sm:gap-7">
          {listing.madeFor && (
            <p className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
              {listing.madeFor.you ? (
                <>
                  <span className="font-semibold">Made for you by {studio}.</span> Only you and {studio} can see this page. Collect it the usual way; you are covered by the same protections.
                </>
              ) : (
                <>
                  <span className="font-semibold">A custom piece for {listing.madeFor.name}.</span> Only they and your side can see this page.
                </>
              )}
            </p>
          )}
          <Link href={`/artists/${listing.sellerId}`} className="flex items-center gap-3">
            <span className="relative flex size-12 items-center justify-center overflow-hidden rounded-full bg-soft font-semibold">
              {listing.seller.image ? <Image src={listing.seller.image} alt="" fill sizes="48px" className="object-cover" /> : initials(studio)}
            </span>
            <span className="flex flex-col">
              <span className="font-semibold">{studio}</span>
              <span className="text-sm text-muted-foreground">
                {kind === "studio" ? "Verified studio" : "Verified artist"} · {listing.seller.city ?? listing.location}
              </span>
            </span>
          </Link>

          <div>
            <h1 className="text-5xl italic leading-[1.05] sm:text-6xl">{listing.title}</h1>
            <p className="mt-4 text-muted-foreground">
              {original ? `${afterArtist(original.artist)}, ${original.date}` : `${listing.year ?? ""} ${listing.medium}`} · {sizeLabel(listing)} ·{" "}
              {listing.framed ? "framed, ready to hang" : "unframed"}
            </p>
            {listing.credit && (
              <p className="mt-2 text-[15px]">
                {listing.kind === "print" ? "Printed by" : "Made by"}{" "}
                {listing.credit.userId ? (
                  <Link href={`/people/${listing.credit.userId}`} className="font-semibold underline-offset-4 hover:underline">
                    {listing.credit.name}
                  </Link>
                ) : (
                  <span className="font-semibold">{listing.credit.name}</span>
                )}
                {" "}at {studio}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className={sold ? "text-4xl text-muted-foreground line-through" : "text-4xl"}>{taka(listing.price)}</span>
            {!sold && (
              <span className="text-sm text-muted-foreground">
                {taka(listing.price * (1 - PLATFORM_FEE))} of it goes to {studio}
              </span>
            )}
          </div>

          <p className="flex items-center gap-2.5 text-[15px]">
            <span className={sold ? "size-2.5 rounded-full bg-sold" : "size-2.5 rounded-full bg-success"} aria-hidden />
            {sold
              ? listing.kind === "print"
                ? `Every print of this edition has been collected.`
                : "Collected. This work has found its home."
              : listing.kind === "print"
                ? `Edition of ${listing.editionSize} · ${availabilityLabel(listing).toLowerCase()} · ready to ship`
                : `One original · ${CONDITION_LABEL[listing.condition]} · ready to ship`}
          </p>

          <WorkActions
            title={listing.title}
            listingId={listing._id}
            sellerId={listing.sellerId}
            kind={listing.kind}
            live={live}
            sold={sold}
            sampleOnly={Boolean(listing.sampleOnly)}
            saveable={!listing.madeFor}
            askLabel={kind === "studio" ? "Ask the studio" : "Ask the artist"}
          />

          {!listing.madeFor && (
            <>
              <AskRubaiAbout />
              <RubaiSees item={{ id: listing._id, title: listing.title, image: listing.images[0]?.url ?? null, byline: bylineOf(listing) }} />
            </>
          )}

          <dl>
            <Detail label="Medium" value={listing.medium} />
            <Detail label="Size" value={sizeLabel(listing)} />
            <Detail label="Framing" value={listing.framed ? "Framed with mat and glazing" : "Unframed"} />
            {listing.kind === "print" && (
              <Detail
                label="Edition"
                value={sold ? `${listing.editionSize} prints, signed and numbered. All have been collected.` : `${listing.editionSize} prints, signed and numbered. Yours gets the next number when you pay.`}
              />
            )}
            <Detail label="Condition" value={CONDITION_LABEL[listing.condition]} />
            <Detail label="Ships from" value={listing.location} />
          </dl>

          {original && (
            <div className="bg-mat p-6">
              <p className="eyebrow text-xs font-semibold text-muted-foreground">The original</p>
              <p className="mt-3 font-display text-2xl italic leading-snug">{original.title}</p>
              <p className="mt-1 text-[15px] text-muted-foreground">
                {original.artist}, {original.date}
                <br />
                {capital(original.medium)}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Held by {heldBy(original.holder)}.
              </p>
              {original.sourceUrl && (
                <a
                  href={original.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  See it at the museum <ExternalLink className="size-3.5" aria-hidden />
                </a>
              )}
            </div>
          )}

          {/* how buying works only matters while the work can still be collected */}
          {!sold && (
          <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <Truck className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              Delivery {taka(listing.deliveryFee)} from {listing.location}, the same fee wherever it goes in Bangladesh. Packed flat, or framed with corner guards.
            </li>
            <li className="flex gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              Cancel any time before it ships for a full refund, and report a problem within 48 hours of delivery.
            </li>
            <li className="flex gap-3">
              <PackageCheck className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
              Payment is held safely and confirmed with the payment gateway before the {kind} ships.
            </li>
          </ul>
          )}
        </div>
      </div>

      <section className="grid gap-10 border-t py-16 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="text-4xl">{original && listing.kind === "print" ? "About this print" : "About this work"}</h2>
        <p className="max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{listing.description}</p>
        {original?.note && (
          <>
            <h2 className="text-4xl">About the original</h2>
            <div className="flex max-w-2xl flex-col gap-4">
              <p className="whitespace-pre-line font-display text-lg leading-relaxed sm:text-xl">{original.note.text}</p>
              <p className="text-sm text-muted-foreground">
                From the {original.note.source}&apos;s notes on {original.title}
                {original.note.license === "CC BY 4.0" ? (
                  <>
                    , shared under{" "}
                    <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-foreground">
                      CC BY 4.0
                    </a>
                  </>
                ) : null}
                .
              </p>
            </div>
          </>
        )}
      </section>

      <MakingOf posts={story} by={studio} />

      <ViewBeacon listingId={listing._id} />
      {/* questions, appreciation and reports are for works on public view, not custom pieces or works waiting for review */}
      {(listing.status === "approved" || sold) && !listing.madeFor && (
        <WorkConversation listingId={listing._id} sellerId={listing.sellerId} sellerKind={kind} appreciationCount={listing.appreciationCount ?? 0} />
      )}

      {fromStudio && fromStudio.items.length > 0 && (
        <section className="border-t py-16">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-4xl">More from {studio}</h2>
            <Link href={`/artists/${listing.sellerId}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              {kind === "studio" ? "Visit the studio" : `Visit ${studio}'s page`}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5">
            {fromStudio.items.map((item, index) => (
              <div key={item._id} className={rowItem(index)}>
                <ArtworkCard listing={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {alikeItems.length > 0 && (
        <section className="border-t py-16">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 className="text-4xl">More like this</h2>
              {alike?.basis === "look" && <p className="mt-2 text-sm text-muted-foreground">Chosen by how the works look: colour, composition and subject, matched by Rubai.</p>}
            </div>
            <Link
              href={`/listings?category=${listing.category.slug}`}
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              All of {listing.category.name}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5">
            {alikeItems.map((item, index) => (
              <div key={item._id} className={rowItem(index)}>
                <ArtworkCard listing={item} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
