import Link from "next/link";
import ArtworkCard from "@/components/art/ArtworkCard";
import Pagination from "@/components/Pagination";
import ReviewCard, { Stars } from "@/components/reviews/ReviewCard";
import { apiFetch } from "@/lib/api";
import type { Listing, Page } from "@/lib/listing";
import type { Review } from "@/lib/order";
import { cn } from "@/lib/utils";

type ReviewPage = Page<Review> & { summary: { count: number; average: number | null; breakdown: { rating: number; n: number }[] } };

export default async function ShopSections({
  sellerId,
  basePath,
  active,
  page,
  stars,
  who,
}: {
  sellerId: string;
  basePath: string;
  active: "works" | "sold" | "reviews";
  page: number;
  stars?: string;
  who: string;
}) {
  const starFilter = Number(stars) >= 1 && Number(stars) <= 5 ? Number(stars) : null;
  const [works, reviews] = await Promise.all([
    active === "reviews" ? null : apiFetch<Page<Listing>>(`/listings?seller=${sellerId}&limit=12&page=${page}${active === "sold" ? "&status=sold" : ""}`).catch(() => null),
    active === "reviews" ? apiFetch<ReviewPage>(`/reviews/artist/${sellerId}?limit=10&page=${page}${starFilter ? `&rating=${starFilter}` : ""}`).catch(() => null) : null,
  ]);
  const join = basePath.includes("?") ? "&" : "?";
  const reviewHref = (next: { stars?: number | null; page?: number }) =>
    `${basePath}${join}${new URLSearchParams({ tab: "reviews", ...(next.stars ? { stars: String(next.stars) } : {}), ...(next.page && next.page > 1 ? { page: String(next.page) } : {}) })}`;

  return active === "reviews" ? (
        <section id="reviews" className="grid gap-10 py-12 lg:grid-cols-[280px_1fr]">
          <div className="flex flex-col gap-4">
            <p className="font-display text-6xl leading-none">{reviews?.summary.average ? reviews.summary.average.toFixed(1) : "New"}</p>
            {reviews?.summary.average && <Stars rating={Math.round(reviews.summary.average)} size="md" />}
            <p className="text-sm text-muted-foreground">
              {reviews?.summary.count
                ? `From ${reviews.summary.count} collector${reviews.summary.count === 1 ? "" : "s"} who received their work`
                : "No reviews yet. Only buyers whose work was delivered can review."}
            </p>
            <ul className="flex flex-col gap-1.5 text-sm">
              {reviews?.summary.breakdown.map((row) => (
                <li key={row.rating}>
                  <Link
                    href={reviewHref({ stars: starFilter === row.rating ? null : row.rating })}
                    aria-current={starFilter === row.rating ? "true" : undefined}
                    className={cn("flex items-center gap-3 rounded px-1 py-0.5 hover:bg-soft", starFilter === row.rating && "bg-soft font-semibold")}
                  >
                    <span className="w-12 shrink-0">{row.rating} star</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-soft">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${reviews.summary.count ? (row.n / reviews.summary.count) * 100 : 0}%` }} />
                    </span>
                    <span className="w-6 shrink-0 text-right text-muted-foreground">{row.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {starFilter && (
              <Link href={reviewHref({})} className="text-sm font-semibold text-primary hover:underline">
                Show all ratings
              </Link>
            )}
          </div>
          <div className="flex flex-col gap-4">
            {!reviews || reviews.items.length === 0 ? (
              <p className="bg-mat p-10 text-center text-muted-foreground">{starFilter ? `No ${starFilter} star reviews.` : `${who} has no reviews yet.`}</p>
            ) : (
              <>
                {reviews.items.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
                <Pagination page={reviews.meta.page} pages={reviews.meta.totalPages} hrefFor={(p) => reviewHref({ stars: starFilter, page: p })} />
              </>
            )}
          </div>
        </section>
      ) : (
      <section className="py-12">
        {!works || works.items.length === 0 ? (
          <p className="bg-mat p-10 text-center text-muted-foreground">
            {active === "sold" ? `No edition from ${who} has been fully collected yet.` : `${who} has no works available right now.`}
          </p>
        ) : (
          <div className="flex flex-col gap-12">
            <div className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-14 sm:grid-cols-2 lg:grid-cols-4 3xl:grid-cols-5">
              {works.items.map((work) => (
                <ArtworkCard key={work._id} listing={work} />
              ))}
            </div>
            <Pagination
              page={works.meta.page}
              pages={works.meta.totalPages}
              hrefFor={(p) => `${basePath}${join}${new URLSearchParams({ tab: active, ...(p > 1 ? { page: String(p) } : {}) })}`}
            />
          </div>
        )}
      </section>
  );
}
