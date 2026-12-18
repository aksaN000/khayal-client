"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { type Category, CONDITION_LABEL, type Condition } from "@/lib/listing";
import { cn } from "@/lib/utils";

const CONDITIONS = Object.entries(CONDITION_LABEL) as [Condition, string][];
const KINDS = [
  { value: "", label: "All works" },
  { value: "original", label: "Originals" },
  { value: "print", label: "Fine-art prints" },
];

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
  };
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="eyebrow mb-3.5 font-sans text-xs font-semibold text-muted-foreground">{children}</h2>;
}

export function MobileFilters({ categories, fixedCategory }: { categories: Category[]; fixedCategory?: string }) {
  const params = useSearchParams();
  const count = ["category", "condition", "kind", "minPrice", "maxPrice"].filter((key) => params.get(key)).length;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button type="button" className="flex h-12 items-center gap-2 rounded-full border bg-card px-5 text-[15px] lg:hidden">
          <SlidersHorizontal className="size-4" aria-hidden /> Filters{count ? ` (${count})` : ""}
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-display text-3xl font-normal">Filters</SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-8">
          <BrowseFilters categories={categories} fixedCategory={fixedCategory} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function BrowseFilters({ categories, fixedCategory }: { categories: Category[]; fixedCategory?: string }) {
  const params = useSearchParams();
  const update = useQueryUpdater();
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const active = params.get("category") ?? "";
  const [categoryQuery, setCategoryQuery] = useState("");
  const listed = categories.filter((category) => category.availableCount > 0 || category.slug === active);
  const term = categoryQuery.trim().toLowerCase();
  const shownCategories = term ? listed.filter((category) => category.name.toLowerCase().includes(term) || category.slug === active) : listed;
  const condition = params.get("condition") ?? "";
  const kind = params.get("kind") ?? "";
  const hasFilters = [fixedCategory ? "" : "category", "condition", "kind", "minPrice", "maxPrice", "search", "location"].some((key) => params.get(key));

  const urlPrices = `${params.get("minPrice") ?? ""}|${params.get("maxPrice") ?? ""}`;
  const [syncedPrices, setSyncedPrices] = useState(urlPrices);
  if (syncedPrices !== urlPrices) {
    setSyncedPrices(urlPrices);
    setMinPrice(params.get("minPrice") ?? "");
    setMaxPrice(params.get("maxPrice") ?? "");
  }

  return (
    <aside aria-label="Filters" className="flex flex-col gap-9 text-[15px]">
      <div>
        <Heading>Show</Heading>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => update({ kind: item.value || null })}
              aria-pressed={kind === item.value}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                kind === item.value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/50",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {fixedCategory ? (
        <div>
          <Heading>Category</Heading>
          <Link href="/categories" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            See all categories
          </Link>
        </div>
      ) : (
      <div>
        <Heading>Category</Heading>
        {listed.length > 8 && (
          <label className="relative mb-3 block">
            <span className="sr-only">Find a category</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              value={categoryQuery}
              onChange={(event) => setCategoryQuery(event.target.value)}
              placeholder="Find a category"
              className="h-9 w-full rounded-full border bg-background pl-8 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
        )}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => update({ category: null })}
            className={cn("flex justify-between text-left", !active ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            <span>All categories</span>
          </button>
          {shownCategories.length === 0 && <p className="text-sm text-muted-foreground">No category called that yet.</p>}
          {shownCategories.map((category) => (
            <button
              key={category._id}
              type="button"
              onClick={() => update({ category: category.slug })}
              aria-pressed={active === category.slug}
              className={cn(
                "flex justify-between gap-3 text-left",
                active === category.slug ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span>{category.name}</span>
              <span className="text-muted-foreground">{category.availableCount}</span>
            </button>
          ))}
        </div>
      </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          update({ minPrice: minPrice.trim() || null, maxPrice: maxPrice.trim() || null });
        }}
      >
        <Heading>Price (৳)</Heading>
        <div className="flex gap-2.5">
          <label className="flex-1">
            <span className="sr-only">Minimum price</span>
            <input
              inputMode="numeric"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value.replace(/\D/g, ""))}
              placeholder="Min"
              className="h-11 w-full rounded-xl border bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <label className="flex-1">
            <span className="sr-only">Maximum price</span>
            <input
              inputMode="numeric"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value.replace(/\D/g, ""))}
              placeholder="Max"
              className="h-11 w-full rounded-xl border bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
        </div>
        <button type="submit" className="mt-2.5 h-10 w-full rounded-full border text-sm font-medium transition-colors hover:bg-soft">
          Apply price
        </button>
      </form>

      <div>
        <Heading>Condition</Heading>
        <div className="flex flex-col gap-2.5">
          {CONDITIONS.map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2.5">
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
            <button type="button" onClick={() => update({ condition: null })} className="w-fit text-sm text-primary underline-offset-4 hover:underline">
              Any condition
            </button>
          )}
        </div>
      </div>

      {hasFilters && (
        <Link href={fixedCategory ? `/categories/${fixedCategory}` : "/listings"} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          <X className="size-4" aria-hidden /> Clear all filters
        </Link>
      )}
    </aside>
  );
}
