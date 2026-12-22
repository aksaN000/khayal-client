import Image from "next/image";
import Link from "next/link";
import { bylineOf, type Listing, taka, thumbOf, availabilityLabel } from "@/lib/listing";
import { cn } from "@/lib/utils";

export default function ArtworkCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const image = listing.images[0];
  const sold = listing.status === "sold";
  return (
    <article className="group flex h-full flex-col">
      {/* the picture and the title open the same page; only the title is a stop for the keyboard and screen readers */}
      <Link href={`/listings/${listing._id}`} tabIndex={-1} aria-hidden className="block">
        <div className="relative flex aspect-square items-center justify-center bg-mat p-3 transition-[padding] duration-500 group-hover:p-2.5 sm:p-8 sm:group-hover:p-7">
          {image && (
            <span className="relative block size-full">
              <Image
                src={thumbOf(image)}
                alt={image.alt ?? listing.title}
                fill
                priority={priority}
                sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
                className="object-contain drop-shadow-[0_18px_24px_rgb(0_0_0/0.22)]"
              />
            </span>
          )}
          {sold && (
            <span className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-background/90 px-2 py-0.5 text-[11px] sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs">
              <span className="size-2 rounded-full bg-sold" aria-hidden /> {listing.kind === "print" ? "Sold out" : "Collected"}
            </span>
          )}
        </div>
      </Link>
      {/* A card is for choosing what to open: who, the price, the title and what is left.
          The story, category, condition and where it ships from are on the work's own page. */}
      <div className="flex flex-1 flex-col gap-1 pt-2.5 text-[13px] text-muted-foreground sm:pt-4 sm:text-sm">
        <div className="flex items-baseline justify-between gap-2 text-foreground sm:gap-3">
          <span className="truncate font-semibold">{bylineOf(listing)}</span>
          <span className={cn("shrink-0 max-sm:hidden", sold && "text-muted-foreground line-through")}>{taka(listing.price)}</span>
        </div>
        <Link
          href={`/listings/${listing._id}`}
          aria-label={`${listing.title}, ${bylineOf(listing)}`}
          className="font-display text-[17px] italic leading-snug text-foreground line-clamp-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xl"
        >
          {listing.title}
        </Link>
        {/* on a phone the price joins this line, so the name above gets the card's full width */}
        <p className="text-xs sm:text-[13px]">
          <span className={cn("font-semibold text-foreground sm:hidden", sold && "font-normal text-muted-foreground line-through")}>{taka(listing.price)}</span>
          <span className="sm:hidden" aria-hidden>
            {" · "}
          </span>
          {listing.kind === "print" ? availabilityLabel(listing) : listing.medium}
        </p>
      </div>
    </article>
  );
}

export function ArtworkCardSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="aspect-square animate-pulse bg-mat" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-soft" />
      <div className="h-5 w-full animate-pulse rounded bg-soft" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-soft" />
    </div>
  );
}
