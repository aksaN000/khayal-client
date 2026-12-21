"use client";

import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { COLOURS } from "@/lib/colours";
import { type Category, CONDITION_LABEL, type Condition } from "@/lib/listing";
import { cn } from "@/lib/utils";

const CONDITIONS = Object.entries(CONDITION_LABEL) as [Condition, string][];
const KINDS = [
  { value: "", label: "All works" },
  { value: "original", label: "Originals" },
  { value: "print", label: "Fine-art prints" },
];

// the kinds and conditions the public works actually have; null when the API could not say, and then every choice shows
export type Facets = { kinds: string[]; conditions: string[] } | null;

export function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!("page" in changes)) next.delete("page");
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    // new results start at the top; staying far down would leave the empty-state message out of sight
    if (window.scrollY > 400) window.scrollTo({ top: 0, behavior: "smooth" });
  };
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="eyebrow mb-3.5 font-sans text-xs font-semibold text-muted-foreground">
      {children}
    </h2>
  );
}

export function MobileFilters({
  categories,
  fixedCategory,
  facets,
}: {
  categories: Category[];
  fixedCategory?: string;
  facets: Facets;
}) {
  const params = useSearchParams();
  const count = [
    "category",
    "colour",
    "condition",
    "kind",
    "minPrice",
    "maxPrice",
  ].filter((key) => params.get(key)).length;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="flex h-12 items-center gap-2 rounded-full border bg-card px-5 text-[15px] lg:hidden"
        >
          <SlidersHorizontal className="size-4" aria-hidden /> Filters
          {count ? ` (${count})` : ""}
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-display text-3xl font-normal">
            Filters
          </SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-8">
          <BrowseFilters
            categories={categories}
            fixedCategory={fixedCategory}
            facets={facets}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function BrowseFilters({
  categories,
  fixedCategory,
  facets,
}: {
  categories: Category[];
  fixedCategory?: string;
  facets: Facets;
}) {
  const params = useSearchParams();
  const update = useQueryUpdater();
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const active = params.get("category") ?? "";
  const condition = params.get("condition") ?? "";
  const kind = params.get("kind") ?? "";
  const colour = params.get("colour") ?? "";
  // a choice no work has would only ever show an empty page, so it is left out (unless it is the one selected, so it can be cleared)
  const kinds = KINDS.filter(
    (item) =>
      !item.value ||
      !facets ||
      facets.kinds.includes(item.value) ||
      kind === item.value,
  );
  const conditions = CONDITIONS.filter(
    ([value]) =>
      !facets || facets.conditions.includes(value) || condition === value,
  );
  const showKinds = kinds.length > 2 || Boolean(kind);
  const showConditions = conditions.length > 1 || Boolean(condition);
  const hasFilters = [
    fixedCategory ? "" : "category",
    "colour",
    "condition",
    "kind",
    "minPrice",
    "maxPrice",
    "search",
    "location",
  ].some((key) => params.get(key));

  const urlPrices = `${params.get("minPrice") ?? ""}|${params.get("maxPrice") ?? ""}`;
  const [syncedPrices, setSyncedPrices] = useState(urlPrices);
  if (syncedPrices !== urlPrices) {
    setSyncedPrices(urlPrices);
    setMinPrice(params.get("minPrice") ?? "");
    setMaxPrice(params.get("maxPrice") ?? "");
  }

  return (
    <aside aria-label="Filters" className="flex flex-col gap-9 text-[15px]">
      {showKinds && (
        <div>
          <Heading>Show</Heading>
          <div className="flex flex-wrap gap-2">
            {kinds.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => update({ kind: item.value || null })}
                aria-pressed={kind === item.value}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  kind === item.value
                    ? "border-foreground bg-foreground text-background"
                    : "hover:border-foreground/50",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <Heading>Colour</Heading>
        <div className="flex flex-wrap gap-2.5">
          {COLOURS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() =>
                update({ colour: colour === item.value ? null : item.value })
              }
              aria-pressed={colour === item.value}
              aria-label={item.label}
              title={item.label}
              className={cn(
                "size-8 rounded-full border border-foreground/15 ring-offset-2 ring-offset-background transition-transform hover:scale-110",
                colour === item.value && "ring-2 ring-foreground",
              )}
              style={{ background: item.swatch }}
            />
          ))}
        </div>
        {colour && (
          <button
            type="button"
            onClick={() => update({ colour: null })}
            className="mt-2.5 w-fit text-sm text-primary underline-offset-4 hover:underline"
          >
            Any colour
          </button>
        )}
      </div>

      {fixedCategory ? (
        <div>
          <Heading>Category</Heading>
          <Link
            href="/categories"
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            See all categories
          </Link>
        </div>
      ) : (
        <div>
          <Heading>Category</Heading>
          <div className="flex max-h-[22rem] flex-col gap-2.5 overflow-y-auto pr-2">
            <button
              type="button"
              onClick={() => update({ category: null })}
              className={cn(
                "flex justify-between text-left",
                !active
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>All categories</span>
            </button>
            {categories
              .filter(
                (category) =>
                  category.availableCount > 0 || category.slug === active,
              )
              .map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => update({ category: category.slug })}
                  aria-pressed={active === category.slug}
                  className={cn(
                    "flex justify-between gap-3 text-left",
                    active === category.slug
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{category.name}</span>
                  <span className="text-muted-foreground">
                    {category.availableCount}
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          update({
            minPrice: minPrice.trim() || null,
            maxPrice: maxPrice.trim() || null,
          });
        }}
      >
        <Heading>Price (৳)</Heading>
        <div className="flex gap-2.5">
          <label className="flex-1">
            <span className="sr-only">Minimum price</span>
            <input
              inputMode="numeric"
              value={minPrice}
              onChange={(event) =>
                setMinPrice(event.target.value.replace(/\D/g, ""))
              }
              placeholder="Min"
              className="h-11 w-full rounded-xl border bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <label className="flex-1">
            <span className="sr-only">Maximum price</span>
            <input
              inputMode="numeric"
              value={maxPrice}
              onChange={(event) =>
                setMaxPrice(event.target.value.replace(/\D/g, ""))
              }
              placeholder="Max"
              className="h-11 w-full rounded-xl border bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-2.5 h-10 w-full rounded-full border text-sm font-medium transition-colors hover:bg-soft"
        >
          Apply price
        </button>
      </form>

      {showConditions && (
        <div>
          <Heading>Condition</Heading>
          <div className="flex flex-col gap-2.5">
            {conditions.map(([value, label]) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2.5"
              >
                <input
                  type="radio"
                  name="condition"
                  checked={condition === value}
                  onChange={() => update({ condition: value })}
                  className="size-4 accent-[var(--primary)]"
                />
                {label}
              </label>
            ))}
            {condition && (
              <button
                type="button"
                onClick={() => update({ condition: null })}
                className="w-fit text-sm text-primary underline-offset-4 hover:underline"
              >
                Any condition
              </button>
            )}
          </div>
        </div>
      )}

      {hasFilters && (
        <Link
          href={fixedCategory ? `/categories/${fixedCategory}` : "/listings"}
          className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          <X className="size-4" aria-hidden /> Clear all filters
        </Link>
      )}
    </aside>
  );
}
