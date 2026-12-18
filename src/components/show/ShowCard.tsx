import Image from "next/image";
import Link from "next/link";
import { type ShowSummary, showDates } from "@/lib/show";
import { cn } from "@/lib/utils";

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
            className={cn("object-cover transition-transform duration-700 group-hover:scale-[1.03]", show.state === "past" && "saturate-50")}
          />
        )}
        <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold">{showDates(show)}</span>
      </div>
      <div className={cn("flex flex-col gap-3 p-6", featured && "justify-center lg:p-10")}>
        <p className="eyebrow text-xs font-semibold text-muted-foreground">
          {show.count} works · curated by {show.curator}
        </p>
        <h2 className={cn("leading-tight", featured ? "text-4xl sm:text-5xl" : "text-3xl")}>{show.title}</h2>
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
        <span className="mt-auto pt-2 text-sm font-semibold text-primary">{show.state === "upcoming" ? "Preview the show" : show.state === "past" ? "Walk through the archive" : "Enter the show"} →</span>
      </div>
    </Link>
  );
}
