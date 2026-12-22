import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { day, type Review } from "@/lib/order";
import { cn, initials } from "@/lib/utils";

export function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star key={value} className={cn(size === "md" ? "size-5" : "size-4", value <= rating ? "fill-primary text-primary" : "text-border")} aria-hidden />
      ))}
    </span>
  );
}

export default function ReviewCard({ review, showWork = true, footer }: { review: Review; showWork?: boolean; footer?: React.ReactNode }) {
  return (
    <article className={cn("flex min-w-0 flex-col gap-3 border bg-card p-5", review.isHidden && "opacity-70")}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft text-sm font-semibold">
            {review.reviewer.image ? <Image src={review.reviewer.image} alt="" fill sizes="40px" className="object-cover" /> : initials(review.reviewer.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold">{review.reviewer.name}</span>
            <span className="block text-xs text-muted-foreground">{day(review.createdAt)} · collected this work</span>
          </span>
        </div>
        <Stars rating={review.rating} />
      </div>
      <p className="whitespace-pre-line break-words text-[15px] leading-relaxed">{review.comment}</p>
      {showWork &&
        (review.listingId ? (
          <Link href={`/listings/${review.listingId}`} className="flex min-w-0 items-center gap-3 border-t pt-3 text-sm text-muted-foreground hover:text-foreground">
            <span className="relative size-10 shrink-0 bg-mat">{review.listing.image && <Image src={review.listing.image} alt="" fill sizes="40px" className="object-contain p-0.5" />}</span>
            <span className="min-w-0">
              <span className="block truncate font-display text-base italic">{review.listing.title}</span>
              {review.sellerName && <span className="block truncate text-xs">For {review.sellerName}</span>}
            </span>
          </Link>
        ) : (
          // a custom piece stays private, so the review names it without showing it
          <p className="border-t pt-3 font-display text-base italic text-muted-foreground">{review.listing.title}</p>
        ))}
      {review.isHidden && <p className="text-sm text-destructive">Hidden by Khayal{review.hiddenReason ? `: ${review.hiddenReason}` : ""}</p>}
      {footer}
    </article>
  );
}
