import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import WalkThrough from "@/components/show/WalkThrough";
import { ApiError } from "@/lib/api";
import { artistOf, availabilityLabel, sizeLabel, taka } from "@/lib/listing";
import { type Show, showDates } from "@/lib/show";
import { serverFetch } from "@/lib/server-api";
import { cn } from "@/lib/utils";

const getShow = cache(async (slug: string) => {
  try {
    return await serverFetch<Show>(`/shows/${slug}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const show = await getShow((await params).slug);
  return show ? { title: show.title, description: show.subtitle || show.statement.slice(0, 150) } : { title: "Show not found" };
}

export default async function ShowPage({ params }: { params: Promise<{ slug: string }> }) {
  const show = await getShow((await params).slug);
  if (!show) notFound();
  const cover = show.cover?.url ?? show.works[0]?.images[0]?.url;

  return (
    <div className="pb-24">
      <section className="relative flex min-h-[56vh] items-end overflow-hidden bg-[#14110f] text-white">
        {cover && <Image src={cover} alt="" fill priority sizes="100vw" className={cn("object-cover opacity-55", show.state === "past" && "saturate-50")} />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#14110f] via-[#14110f]/40 to-transparent" />
        <div className="relative mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-5 pb-12 pt-24 sm:px-8">
          <Link href="/shows" className="w-fit text-sm text-white/70 hover:text-white">
            ← All shows
          </Link>
          <p className="eyebrow text-xs font-semibold text-white/70">
            {showDates(show)} · curated by {show.curator}
          </p>
          <h1 className="max-w-3xl text-5xl leading-tight sm:text-7xl">{show.title}</h1>
          {show.subtitle && <p className="max-w-2xl text-lg text-white/80">{show.subtitle}</p>}
          {!show.published && <span className="w-fit rounded-full bg-amber-500/90 px-3 py-1 text-xs font-semibold text-black">Draft, only admins can see this</span>}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-5">
          <p className="eyebrow text-xs font-semibold text-muted-foreground">About the show</p>
          <WalkThrough works={show.works} title={show.title} />
          <p className="text-sm text-muted-foreground">
            {show.works.length} works · use the arrow keys or swipe to move between them.
            {show.state === "upcoming" ? " The show opens soon; this is an early look." : ""}
          </p>
        </div>
        <p className="whitespace-pre-line font-display text-2xl leading-relaxed">{show.statement}</p>
      </section>

      <ol className="mx-auto flex max-w-[1240px] flex-col gap-20 px-5 sm:px-8">
        {show.works.map((work, index) => (
          <li key={work._id} className={cn("grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]", index % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
            <Link href={`/listings/${work._id}`} className="relative flex aspect-[4/3] items-center justify-center bg-mat p-6 sm:p-12">
              <span className="relative block size-full">
                <Image
                  src={work.images[0].url}
                  alt={work.images[0].alt ?? work.title}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-contain drop-shadow-[0_18px_24px_rgb(0_0_0/0.22)]"
                />
              </span>
            </Link>
            <div className="flex flex-col gap-2">
              <p className="text-sm tabular-nums text-muted-foreground">
                {String(index + 1).padStart(2, "0")} / {String(show.works.length).padStart(2, "0")}
              </p>
              <h2 className="font-display text-3xl italic leading-snug">{work.title}</h2>
              <p className="text-muted-foreground">
                After {artistOf(work)}
                {work.original?.date ? `, ${work.original.date}` : ""}
              </p>
              <p className="text-sm text-muted-foreground">
                {work.medium} · {sizeLabel({ widthCm: work.widthCm, heightCm: work.heightCm, depthCm: null })}
              </p>
              <p className="text-sm">
                From{" "}
                <Link href={`/artists/${work.sellerId}`} className="font-semibold hover:underline">
                  {work.seller.businessName ?? work.seller.name}
                </Link>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <span className="font-semibold">{work.status === "sold" ? availabilityLabel(work) : taka(work.price)}</span>
                <Link href={`/listings/${work._id}`} className="text-sm font-semibold text-primary hover:underline">
                  View work and look closer →
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
