import Link from "next/link";
import { Suspense } from "react";
import ArtworkCard from "@/components/art/ArtworkCard";
import BrowseFilters, { type Facets, MobileFilters } from "@/components/browse/BrowseFilters";
import BrowseToolbar from "@/components/browse/BrowseToolbar";
import Pagination from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import { colourOf } from "@/lib/colours";
import type { Category, Listing, Page } from "@/lib/listing";

const KEYS = ["search", "category", "colour", "kind", "condition", "location", "medium", "minPrice", "maxPrice", "sort", "page"] as const;

export type Search = Partial<Record<(typeof KEYS)[number], string | string[]>>;

function toQuery(params: Search, extra: Record<string, string> = {}) {
  const query = new URLSearchParams();
  for (const key of KEYS) {
    const value = params[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  for (const [key, value] of Object.entries(extra)) query.set(key, value);
  return query;
}

// the filters that narrow the category counts: everything in use except the category itself and the paging
function facetQuery(params: Search) {
  const query = toQuery(params);
  for (const key of ["category", "page", "sort"]) query.delete(key);
  return query;
}

export default async function CollectionView({ params, fixedCategory, basePath }: { params: Search; fixedCategory?: string; basePath: string }) {
  const query = toQuery(params, { limit: "12", ...(fixedCategory ? { category: fixedCategory } : {}) });
  const [result, categories, facets] = await Promise.all([
    apiFetch<Page<Listing>>(`/listings?${query}`).catch((error: Error) => error),
    apiFetch<Category[]>("/categories").catch(() => [] as Category[]),
    apiFetch<NonNullable<Facets>>(`/listings/facets?${facetQuery(params)}`).catch((): Facets => null),
  ]);

  const activeCategory = categories.find((category) => category.slug === (fixedCategory ?? params.category));
  const activeColour = colourOf(typeof params.colour === "string" ? params.colour : null);
  const hrefFor = (page: number) => {
    const next = toQuery(params);
    if (page > 1) next.set("page", String(page));
    else next.delete("page");
    const text = next.toString();
    return text ? `${basePath}?${text}` : basePath;
  };

  return (
    <div className="mx-auto page-width px-5 sm:px-8">
      <section className="flex flex-wrap items-end justify-between gap-5 pb-4 pt-8 sm:gap-6 sm:pb-6 sm:pt-14">
        <div>
          <h1 className="text-5xl leading-none sm:text-6xl">
            {activeCategory ? activeCategory.name : "The collection"}
            {activeColour && <span className="text-muted-foreground"> in {activeColour.label.toLowerCase()}</span>}
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            {activeCategory
              ? activeCategory.description
              : "Paintings, prints, textiles and calligraphy from Bangladeshi artists and studios, every work reviewed by our team."}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <Suspense>
            <BrowseToolbar />
            <MobileFilters categories={categories} fixedCategory={fixedCategory} facets={facets} />
          </Suspense>
        </div>
      </section>

      <div className="grid gap-12 pb-12 pt-2 sm:pt-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <Suspense>
            <BrowseFilters categories={categories} fixedCategory={fixedCategory} facets={facets} />
          </Suspense>
        </div>

        <div className="flex min-w-0 flex-col gap-4 sm:gap-11">
          {result instanceof Error ? (
            <div className="bg-mat p-10 text-center">
              <h2 className="text-3xl">The collection could not load</h2>
              <p className="mt-2 text-muted-foreground">{result.message}. Please refresh the page in a moment.</p>
            </div>
          ) : result.items.length === 0 && result.meta.total > 0 ? (
            // a page number past the end (an old link, or a typed address) is not the same as filters that match nothing
            <div className="bg-mat p-10 text-center">
              <h2 className="text-3xl">This page is past the end</h2>
              <p className="mt-2 text-muted-foreground">
                There {result.meta.totalPages === 1 ? "is 1 page" : `are ${result.meta.totalPages} pages`} of works here.
              </p>
              <Link href={hrefFor(1)} className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">
                Back to the first page
              </Link>
            </div>
          ) : result.items.length === 0 ? (
            <div role="status" className="bg-mat p-10 text-center">
              <h2 className="text-3xl">No works match these filters</h2>
              <p className="mt-2 text-muted-foreground">Try a wider price range, another category, or a different search.</p>
              <Link href={basePath} className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">
                See all works
              </Link>
            </div>
          ) : (
            <>
              <h2 className="sr-only">Works</h2>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {result.meta.total} {result.meta.total === 1 ? "work" : "works"}
                {params.search ? ` for "${params.search}"` : ""}
              </p>
              <div className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
                {result.items.map((listing, index) => (
                  <ArtworkCard key={listing._id} listing={listing} priority={index < 3} />
                ))}
              </div>
              <Pagination page={result.meta.page} pages={result.meta.totalPages} hrefFor={hrefFor} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
