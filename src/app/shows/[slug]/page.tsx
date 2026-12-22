import { Archive, ArrowLeft, ArrowRight, MapPin, Monitor } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import RemindButton from "@/components/show/RemindButton";
import VisitCard from "@/components/show/VisitCard";
import WalkThrough from "@/components/show/WalkThrough";
import { ApiError } from "@/lib/api";
import { artistOf, availabilityLabel, sizeLabel, taka } from "@/lib/listing";
import { formatLabel, fromNow, longDate, type Show, type ShowWork } from "@/lib/show";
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

const REVIEW_NOTE: Record<Show["status"], string | null> = {
  draft: "Draft. Only the curator and the Khayal team can see this.",
  pending: "Waiting for review. Only the curator and the Khayal team can see this.",
  rejected: "Sent back to the curator. Only the curator and the Khayal team can see this.",
  published: null,
};

function Curator({ show }: { show: Show }) {
  const account = show.curatorAccount;
  if (!account) return <>{show.curator}</>;
  return (
    <Link href={account.kind === "studio" ? `/artists/${account._id}` : `/people/${account._id}`} className="underline-offset-4 hover:underline">
      {account.name}
    </Link>
  );
}

function Moment({ show }: { show: Show }) {
  if (show.state === "upcoming") return <>Opens {longDate(show.opensAt)}, {fromNow(show.opensAt)}</>;
  if (show.state === "past") return <>Closed {show.closesAt ? longDate(show.closesAt) : ""}</>;
  return (
    <span className="flex items-center gap-2">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/70 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-white" />
      </span>
      On view{show.closesAt ? ` · closes ${fromNow(show.closesAt)}` : ""}
    </span>
  );
}

function WorkFacts({ work }: { work: ShowWork }) {
  return (
    <>
      <p className="text-muted-foreground">
        After {artistOf(work)}
        {work.original?.date ? `, ${work.original.date}` : ""}
      </p>
      <p className="text-sm text-muted-foreground">
        {work.medium} · {sizeLabel({ widthCm: work.widthCm, heightCm: work.heightCm, depthCm: null })}
      </p>
    </>
  );
}

// On view: every work, large, one after another.
function Hanging({ show }: { show: Show }) {
  return (
    <ol className="mx-auto flex page-width flex-col gap-20 px-5 sm:px-8">
      {show.works.map((work, index) => (
        <li key={work._id} className={cn("grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]", index % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
          <Link href={`/listings/${work._id}`} className="relative flex aspect-[4/3] items-center justify-center bg-mat p-6 sm:p-12">
            <span className="relative block size-full">
              <Image src={work.images[0].url} alt={work.images[0].alt ?? work.title} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-contain drop-shadow-[0_18px_24px_rgb(0_0_0/0.22)]" />
            </span>
          </Link>
          <div className="flex flex-col gap-2">
            <p className="text-sm tabular-nums text-muted-foreground">
              {String(index + 1).padStart(2, "0")} / {String(show.works.length).padStart(2, "0")}
            </p>
            <h2 className="font-display text-3xl italic leading-snug">{work.title}</h2>
            <WorkFacts work={work} />
            {work.original?.note && <p className="line-clamp-4 text-[15px] leading-relaxed">{work.original.note.text}</p>}
            <p className="text-sm">
              From{" "}
              <Link href={`/artists/${work.sellerId}`} className="font-semibold hover:underline">
                {work.seller.businessName ?? work.seller.name}
              </Link>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <span className="font-semibold">{work.status === "sold" ? availabilityLabel(work) : taka(work.price)}</span>
              <Link href={`/listings/${work._id}`} className="text-sm font-semibold text-primary hover:underline">
                View work and look closer <ArrowRight className="inline size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

// Upcoming: a first look at a few works; the rest are hung on opening day.
function FirstLook({ show }: { show: Show }) {
  const shown = show.works.slice(0, 3);
  const rest = show.works.length - shown.length;
  return (
    <section aria-label="A first look" className="mx-auto flex page-width flex-col gap-6 px-5 sm:px-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl sm:text-3xl">A first look</h2>
        <p className="text-sm text-muted-foreground">
          {rest > 0 ? `${shown.length} of the ${show.works.length} works. The rest are hung on ${longDate(show.opensAt)}.` : `The works go up on ${longDate(show.opensAt)}.`}
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        {shown.map((work) => (
          <Link key={work._id} href={`/listings/${work._id}`} className="group flex flex-col gap-3">
            <span className="relative block aspect-square bg-mat p-6">
              <span className="relative block size-full">
                <Image src={work.images[0].thumb ?? work.images[0].url} alt={work.images[0].alt ?? work.title} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-contain" />
              </span>
            </span>
            <span className="font-display text-xl italic leading-snug group-hover:underline">{work.title}</span>
          </Link>
        ))}
      </div>
      {rest > 0 && <p className="border border-dashed px-5 py-4 text-center text-sm text-muted-foreground">{rest === 1 ? "One more work" : `${rest} more works`} on opening day.</p>}
    </section>
  );
}

// Past: the room as it was hung, as a quiet grid.
function TheArchive({ show }: { show: Show }) {
  return (
    <section aria-label="The room as it was hung" className="mx-auto flex page-width flex-col gap-6 px-5 sm:px-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl sm:text-3xl">The room as it was hung</h2>
        <p className="text-sm text-muted-foreground">The show has closed. Most works are still with their studios, and each one can be opened from here.</p>
      </div>
      <ol className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5">
        {show.works.map((work, index) => (
          <li key={work._id}>
            <Link href={`/listings/${work._id}`} className="group flex flex-col gap-2">
              <span className="relative block aspect-square bg-mat p-5">
                <span className="relative block size-full">
                  <Image src={work.images[0].thumb ?? work.images[0].url} alt={work.images[0].alt ?? work.title} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-contain grayscale-[35%] transition duration-500 group-hover:grayscale-0" />
                </span>
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
              <span className="font-display text-lg italic leading-snug group-hover:underline">{work.title}</span>
              <span className="text-xs text-muted-foreground">
                After {artistOf(work)} · {work.status === "sold" ? availabilityLabel(work) : taka(work.price)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function ShowPage({ params }: { params: Promise<{ slug: string }> }) {
  const show = await getShow((await params).slug);
  if (!show) notFound();
  const cover = show.cover?.url ?? show.works[0]?.images[0]?.url;
  const FormatIcon = show.format === "in-person" ? MapPin : Monitor;
  const review = REVIEW_NOTE[show.status];

  return (
    <div className="flex flex-col gap-16 pb-24">
      <section className="relative flex min-h-[56vh] items-end overflow-hidden bg-[#14110f] text-white">
        {cover && <Image src={cover} alt="" fill priority sizes="100vw" className={cn("object-cover", show.state === "past" ? "opacity-40 grayscale" : show.state === "upcoming" ? "opacity-45 blur-[2px]" : "opacity-55")} />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#14110f] via-[#14110f]/40 to-transparent" />
        <div className="relative mx-auto flex w-full page-width flex-col gap-3 px-5 pb-12 pt-24 sm:px-8">
          <Link href="/shows" className="inline-flex w-fit items-center gap-2 text-sm text-white/70 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> All shows
          </Link>
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-white/80">
            <Moment show={show} />
            <span aria-hidden className="max-sm:hidden">·</span>
            <span className="flex items-center gap-1.5">
              <FormatIcon className="size-3.5" aria-hidden /> {formatLabel(show)}
            </span>
          </p>
          <h1 className="max-w-3xl text-5xl leading-tight sm:text-7xl">{show.title}</h1>
          {show.subtitle && <p className="max-w-2xl text-lg text-white/80">{show.subtitle}</p>}
          <p className="text-sm text-white/70">
            Curated by <Curator show={show} />
          </p>
          {show.state === "upcoming" && show.published && (
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <RemindButton showId={show._id} reminded={show.reminded} opens={fromNow(show.opensAt)} tone="dark" />
              {show.reminders > 0 && <span className="text-sm text-white/70">{show.reminders === 1 ? "1 person is waiting for it" : `${show.reminders} people are waiting for it`}</span>}
            </div>
          )}
          {show.state === "past" && (
            <span className="mt-2 flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">
              <Archive className="size-3.5" aria-hidden /> From the archive
            </span>
          )}
          {review && <span className="w-fit rounded-full bg-amber-500/90 px-3 py-1 text-xs font-semibold text-black">{review}</span>}
        </div>
      </section>

      <section className="mx-auto grid w-full page-width gap-10 px-5 sm:px-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          <p className="eyebrow text-xs font-semibold text-muted-foreground">About the show</p>
          <p className="whitespace-pre-line font-display text-xl leading-relaxed sm:text-2xl">{show.statement}</p>
        </div>
        <div className="flex flex-col gap-6">
          <VisitCard show={show} />
          {show.state === "on-view" && (
            <div className="flex flex-col gap-3">
              <p className="eyebrow text-xs font-semibold text-muted-foreground">Walk through</p>
              <WalkThrough works={show.works} title={show.title} />
              <p className="text-sm text-muted-foreground">{show.works.length} works · <span className="sm:hidden">swipe to move between them.</span>
                <span className="max-sm:hidden">use the arrow keys or swipe to move between them.</span></p>
            </div>
          )}
          {show.format === "online" && show.state !== "on-view" && (
            <p className="border bg-card p-6 text-sm text-muted-foreground">
              {show.state === "upcoming"
                ? `An online show. On ${longDate(show.opensAt)} you can walk through every work here, one at a time.`
                : `An online show that ran from ${longDate(show.opensAt)}${show.closesAt ? ` to ${longDate(show.closesAt)}` : ""}.`}
            </p>
          )}
        </div>
      </section>

      {show.state === "on-view" ? <Hanging show={show} /> : show.state === "upcoming" ? <FirstLook show={show} /> : <TheArchive show={show} />}
    </div>
  );
}
