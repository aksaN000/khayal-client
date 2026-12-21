import Image from "next/image";
import Link from "next/link";
import { bylineOf, CONDITION_LABEL, type Listing, taka, thumbOf, availabilityLabel } from "@/lib/listing";
import { cn } from "@/lib/utils";

export default function ArtworkCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const image = listing.images[0];
  const sold = listing.status === "sold";
  return (
    <article className="group flex h-full flex-col">
      <Link href={`/listings/${listing._id}`} className="block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label={`${listing.title}, ${bylineOf(listing)}`}>
        <div className="relative flex aspect-square items-center justify-center bg-mat p-6 transition-[padding] duration-500 group-hover:p-5 sm:p-8 sm:group-hover:p-7">
          {image && (
            <span className="relative block size-full">
              <Image
                src={thumbOf(image)}
                alt={image.alt ?? listing.title}
                fill
                priority={priority}
                sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 90vw"
                className="object-contain drop-shadow-[0_18px_24px_rgb(0_0_0/0.22)]"
              />
            </span>
          )}
          {sold && (
            <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-xs">
              <span className="size-2 rounded-full bg-sold" aria-hidden /> {listing.kind === "print" ? "Sold out" : "Collected"}
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1 pt-4 text-sm text-muted-foreground">
        <div className="flex items-baseline justify-between gap-3 text-foreground">
          <span className="truncate font-semibold">{bylineOf(listing)}</span>
          <span className={cn("shrink-0", sold && "text-muted-foreground line-through")}>{taka(listing.price)}</span>
        </div>
        <Link href={`/listings/${listing._id}`} className="font-display text-xl italic leading-snug text-foreground line-clamp-2 hover:underline">
          {listing.title}
        </Link>
        <p className="line-clamp-1">{listing.description}</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
          <span>{listing.category.name}</span>
          <span className="rounded-full border px-2 py-px text-xs">{CONDITION_LABEL[listing.condition]}</span>
        </p>
        <p className="text-[13px]">
          {listing.kind === "print" ? availabilityLabel(listing) : listing.medium} · {listing.location}
        </p>
        <Link
          href={`/listings/${listing._id}`}
          className="mt-auto w-fit pt-2 text-[13px] font-semibold text-primary underline-offset-4 hover:underline"
        >
          View details
        </Link>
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
