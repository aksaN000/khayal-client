import { MapPin, Monitor } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { dateParts, formatLabel, type ShowSummary, showMoment } from "@/lib/show";
import { cn } from "@/lib/utils";

function Format({ show, className }: { show: ShowSummary; className?: string }) {
  const Icon = show.format === "in-person" ? MapPin : Monitor;
  return (
    <span className={cn("flex items-center gap-1.5 text-xs font-semibold", className)}>
      <Icon className="size-3.5" aria-hidden /> {formatLabel(show)}
    </span>
  );
}

// On view: the big card, with a live marker and the closing countdown.
export default function ShowCard({ show, featured = false }: { show: ShowSummary; featured?: boolean }) {
  const cover = show.cover?.url;
  return (
    <Link href={`/shows/${show.slug}`} className={cn("group grid overflow-hidden border bg-card transition-colors hover:border-foreground/25", featured && "lg:grid-cols-[1.4fr_1fr]")}>
      <div className={cn("relative overflow-hidden bg-mat", featured ? "aspect-[4/3] lg:aspect-auto lg:min-h-[420px]" : "aspect-[4/3]")}>
        {cover && (
          <Image
            src={cover}
            alt=""
            fill
            priority={featured}
            sizes={featured ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        )}
        <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-primary" />
          </span>
          On view · {showMoment(show).toLowerCase()}
        </span>
      </div>
      <div className={cn("flex flex-col gap-3 p-6", featured && "justify-center lg:p-10")}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          <Format show={show} />
          <span className="text-xs">
            {show.count} works · curated by {show.curator}
          </span>
        </div>
        <h3 className={cn("leading-tight", featured ? "text-3xl sm:text-5xl" : "text-3xl")}>{show.title}</h3>
        {show.subtitle && <p className="text-muted-foreground">{show.subtitle}</p>}
        {featured && show.preview.length > 1 && (
          <div className="mt-3 flex gap-2" aria-hidden>
            {show.preview.slice(1, 4).map((src) => (
              <span key={src} className="relative size-16 overflow-hidden bg-mat">
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </span>
            ))}
          </div>
        )}
        <span className={cn("pt-2 text-sm font-semibold text-primary", featured ? "mt-2" : "mt-auto")}>{show.format === "in-person" ? "Visit, or walk through online" : "Enter the show"} →</span>
      </div>
    </Link>
  );
}

// Coming soon: led by the opening date, like an invitation.
export function UpcomingShow({ show }: { show: ShowSummary }) {
  const opens = dateParts(show.opensAt);
  return (
    <Link href={`/shows/${show.slug}`} className="group grid grid-cols-[5.5rem_1fr] overflow-hidden border bg-card transition-colors hover:border-foreground/25 sm:grid-cols-[6.5rem_1fr_11rem]">
      <div className="flex flex-col items-center justify-center gap-0.5 border-r bg-soft py-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{opens.month}</span>
        <span className="font-display text-5xl leading-none">{opens.day}</span>
        <span className="text-xs text-muted-foreground">{opens.year}</span>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-1.5 p-5">
        <p className="text-xs font-semibold text-primary">{showMoment(show)}</p>
        <h3 className="text-2xl leading-tight sm:text-3xl">{show.title}</h3>
        <p className="text-sm text-muted-foreground">Curated by {show.curator}</p>
        <Format show={show} className="text-muted-foreground" />
      </div>
      <div className="relative hidden overflow-hidden bg-mat sm:block">
        {show.cover && <Image src={show.cover.thumb ?? show.cover.url} alt="" fill sizes="176px" className="object-cover opacity-90 blur-[1px] transition duration-500 group-hover:opacity-100 group-hover:blur-0" />}
      </div>
    </Link>
  );
}

// A show as one quiet line; past shows are greyed like the archive.
export function PastShow({ show }: { show: ShowSummary }) {
  return (
    <Link href={`/shows/${show.slug}`} className="group flex items-center gap-4 border-b py-4 transition-colors hover:bg-soft/50">
      <span className="relative size-20 shrink-0 overflow-hidden bg-mat">
        {show.cover && <Image src={show.cover.thumb ?? show.cover.url} alt="" fill sizes="80px" className={cn("object-cover transition duration-500", show.state === "past" && "grayscale-[60%] group-hover:grayscale-0")} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted-foreground">
          {showMoment(show)} · {formatLabel(show)}
        </span>
        <span className="block truncate font-display text-2xl leading-tight">{show.title}</span>
        <span className="block text-sm text-muted-foreground">
          {show.count} works · curated by {show.curator}
        </span>
      </span>
      <span className="hidden text-sm font-semibold text-primary sm:block">{show.state === "past" ? "Revisit the show" : show.state === "upcoming" ? "Preview" : "Enter the show"} →</span>
    </Link>
  );
}
