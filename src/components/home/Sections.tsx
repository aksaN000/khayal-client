import { BadgeCheck, Eye, MessageSquareHeart, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { COLOURS } from "@/lib/colours";
import ArtworkCard from "@/components/art/ArtworkCard";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import type { Category, Listing } from "@/lib/listing";
import { initials } from "@/lib/utils";
import SectionHeading from "./SectionHeading";
import { ratingText } from "@/lib/listing";

export type ArtistSummary = {
  _id: string;
  name: string;
  image: string | null;
  businessName: string | null;
  city: string | null;
  bio: string | null;
  businessDescription?: string | null;
  availableCount: number;
  soldCount: number;
  collectedCount?: number;
  rating: number | null;
  reviewCount: number;
  cover: string | null;
  kind?: "person" | "studio";
  team?: { _id: string; name: string; image: string | null; roleName: string | null; owner: boolean; isArtist: boolean }[];
};

export function Quote({ text, by, bordered = false }: { text: string; by: string; bordered?: boolean }) {
  return (
    <section className={bordered ? "border-y py-14 text-center sm:py-24" : "py-12 text-center sm:py-20"}>
      <Reveal>
        <p className="mx-auto max-w-3xl font-display text-3xl italic leading-snug sm:text-4xl">&ldquo;{text}&rdquo;</p>
        <p className="eyebrow mt-5 text-muted-foreground">{by}</p>
      </Reveal>
    </section>
  );
}

export function WorksGrid({ title, text, href, linkLabel, works, empty }: { title: string; text?: string; href: string; linkLabel: string; works: Listing[]; empty: string }) {
  return (
    <section className="py-12 sm:py-20">
      <SectionHeading title={title} text={text} href={href} linkLabel={linkLabel} />
      {works.length === 0 ? (
        <p className="bg-mat p-10 text-center text-muted-foreground">{empty}</p>
      ) : (
        <Stagger className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-14 md:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5">
          {works.slice(0, 5).map((work, index) => (
            // a fifth work fills the fifth column on very wide screens and stays out of the four-column rows below that
            <StaggerItem key={work._id} className={index === 4 ? "hidden h-full 3xl:block" : "h-full"}>
              <ArtworkCard listing={work} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}

const STEPS = [
  { title: "Join as an explorer or an artist", text: "Explorers follow, save and collect. Artists share their work and process, can get verified, and open a shop when they are ready." },
  { title: "Wander the collection", text: "Browse by category, walk through an online show, or tell Rubai about your room. Ask the artist anything about a piece before you decide." },
  { title: "Collect with care", text: "Pay by card today, with bKash, Nagad and local cards coming soon. Your payment is confirmed before the work ships." },
  { title: "Live with it, then tell us", text: "Confirm delivery when the work arrives, then leave a review that helps the next person and the artist." },
];

export function HowItWorks() {
  return (
    <section className="border-t py-14 sm:py-24">
      <SectionHeading title="How Khayal works" text="Four quiet steps from first look to a work on your wall." />
      <Stagger className="grid gap-10 md:grid-cols-3 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <StaggerItem key={step.title} className="flex flex-col gap-3 border-t-2 border-foreground pt-5">
            <span className="font-display text-4xl text-muted-foreground">{index + 1}</span>
            <h3 className="text-2xl leading-snug">{step.title}</h3>
            <p className="text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

export function CategoryStrip({ categories: all }: { categories: Category[] }) {
  // only categories with something to see; none at all and the section steps aside
  const categories = all.filter((category) => (category.availableCount ?? 0) > 0);
  if (categories.length === 0) return null;
  return (
    <section className="py-12 sm:py-20">
      <SectionHeading title="Popular categories" text="Ways into the collection, ordered by how many works each one holds." href="/categories" linkLabel="All categories" />
      <Stagger className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((category) => (
          <StaggerItem key={category._id}>
            <Link href={`/categories/${category.slug}`} className="group block">
              <div className="relative mb-3 aspect-square bg-mat">
                {category.image && (
                  <span className="absolute inset-5 block transition-[inset] duration-500 group-hover:inset-4">
                    <Image src={category.image} alt="" fill sizes="(min-width: 1024px) 15vw, 45vw" className="object-contain" />
                  </span>
                )}
              </div>
              <span className="block font-display text-xl leading-tight group-hover:underline">{category.name}</span>
              <span className="text-sm text-muted-foreground">{category.availableCount} works</span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

// A row of painted colours, each a way into the collection.
// available: the colours some work has (null when unknown); a swatch that leads to an empty page is left out
export function ColourStrip({ available }: { available: string[] | null }) {
  return (
    <section className="pb-12 sm:pb-20">
      <SectionHeading title="Browse by colour" text="Find a work by the colour you want to live with." href="/colours" linkLabel="See the colour field" />
      <Stagger className="grid grid-cols-4 justify-items-center gap-x-4 gap-y-8 sm:grid-cols-8">
        {COLOURS.filter((colour) => !available || available.includes(colour.value)).map((colour) => (
          <StaggerItem key={colour.value}>
            <Link href={`/listings?colour=${colour.value}`} className="group flex w-20 flex-col items-center gap-3 text-center sm:w-24">
              <span
                className="block size-16 rounded-full border border-foreground/25 shadow-[inset_0_-6px_14px_rgb(0_0_0/0.18),0_10px_24px_rgb(0_0_0/0.10)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105 sm:size-20"
                style={{ background: colour.swatch }}
                aria-hidden
              />
              <span className="text-sm leading-tight group-hover:underline">{colour.label}</span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

export function FeaturedArtists({ artists }: { artists: ArtistSummary[] }) {
  if (artists.length === 0) return null;
  return (
    <section className="border-t py-14 sm:py-24">
      <SectionHeading title="Artists and studios to know" text="Verified artists who offer their own work, and studios with their teams, with what collectors say." href="/artists" linkLabel="All artists and studios" />
      <Stagger className="grid gap-8 md:grid-cols-3 lg:grid-cols-4">
        {artists.map((artist) => {
          const name = artist.businessName ?? artist.name;
          const studio = artist.kind === "studio";
          return (
            <StaggerItem key={artist._id} className="h-full">
              <Link href={studio ? `/artists/${artist._id}` : `/people/${artist._id}?tab=works`} className="group flex h-full flex-col gap-4 bg-card p-6">
                <div className="flex items-center gap-3">
                  <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft font-semibold">
                    {artist.image ? <Image src={artist.image} alt="" fill sizes="56px" className="object-cover" /> : initials(name)}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-semibold group-hover:underline">{name}</span>
                    <span className="text-sm text-muted-foreground">
                      {studio ? "Studio" : "Artist"} · {artist.city ?? "Bangladesh"}
                    </span>
                  </span>
                </div>
                {/* a studio writes about itself in its shop description */}
                {(artist.bio || artist.businessDescription) && <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{artist.bio || artist.businessDescription}</p>}
                <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  <span>{artist.availableCount} works</span>
                  <span>{artist.collectedCount ?? artist.soldCount} collected from the shop</span>
                  <span>{ratingText(artist.rating, artist.reviewCount)}</span>
                </p>
              </Link>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

const BENEFITS = [
  { icon: BadgeCheck, title: "Verified artists and studios", text: "Every studio sends an ID and proof of its own work before it can offer anything to collectors." },
  { icon: Eye, title: "Every work reviewed", text: "Our team looks at each listing before it goes live, and again whenever the artist changes it." },
  { icon: ShieldCheck, title: "Safe payments", text: "Card payments today, with bKash, Nagad and local cards coming soon, and every payment is confirmed with the payment gateway before an order goes ahead." },
  { icon: MessageSquareHeart, title: "Honest reviews", text: "Only people who received a work can review its studio, one review for each order." },
  { icon: Sparkles, title: "Rubai, your art guide", text: "Describe your room, light, feeling and budget, and Rubai suggests real works from the collection." },
];

export function WhyKhayal() {
  return (
    <section className="grid gap-8 border-t py-14 sm:gap-12 sm:py-24 lg:grid-cols-[1fr_1.3fr]">
      <Reveal>
        <h2 className="text-4xl leading-tight sm:text-5xl">Why choose Khayal</h2>
        <p className="mt-4 max-w-md text-muted-foreground">
          Much of the art in Bangladesh changes hands on social media, where nobody can check who made a work or whether a payment is safe. Khayal is
          built around trust.
        </p>
      </Reveal>
      <Stagger className="flex flex-col">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <StaggerItem key={title} className="flex gap-5 border-b py-5 first:pt-0">
            <Icon className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
            <span className="flex flex-col gap-1">
              <span className="font-display text-2xl leading-tight">{title}</span>
              <span className="text-[15px] leading-relaxed text-muted-foreground">{text}</span>
            </span>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

export function ArtistInvite() {
  return (
    <section className="py-12 sm:py-20">
      <Reveal className="grid items-center gap-8 bg-mat p-6 sm:gap-10 sm:p-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="text-4xl leading-tight sm:text-5xl">Are you an artist?</h2>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Make Khayal your studio. Share your process with people who care, build a following, and offer your work to collectors once our team has
            verified your studio. You keep 88% of every sale.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link href="/register?type=seller" className="flex h-12 items-center justify-center rounded-full bg-primary px-7 font-semibold max-sm:w-full text-primary-foreground transition-opacity hover:opacity-90">
            Open your studio
          </Link>
          <Link href="/about" className="flex h-12 items-center justify-center rounded-full border px-6 font-semibold max-sm:w-full transition-colors hover:bg-background">
            How it works
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
