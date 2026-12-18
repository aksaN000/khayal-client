"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Category } from "@/lib/listing";

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const shown = term ? categories.filter((category) => category.name.toLowerCase().includes(term) || category.description.toLowerCase().includes(term)) : categories;

  return (
    <div className="flex flex-col gap-10">
      <label className="relative w-full max-w-md">
        <span className="sr-only">Find a category</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a category, like kantha or botanical"
          className="h-12 w-full rounded-full border bg-background pl-11 pr-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      {shown.length === 0 ? (
        <p className="bg-mat p-10 text-center text-muted-foreground">
          No category matches &ldquo;{query.trim()}&rdquo;. Try another word, or{" "}
          <Link href={`/listings?search=${encodeURIComponent(query.trim())}`} className="font-semibold text-primary hover:underline">
            search every work
          </Link>
          .
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((category, index) => (
            <Link key={category._id} href={`/categories/${category.slug}`} className="group block">
              <div className="relative mb-4 aspect-[4/3] w-full bg-mat">
                {category.image && (
                  <span className="absolute inset-8 block transition-[inset] duration-500 group-hover:inset-6">
                    <Image
                      src={category.image}
                      alt=""
                      fill
                      priority={index < 3}
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                      className="object-contain drop-shadow-[0_18px_24px_rgb(0_0_0/0.22)]"
                    />
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-3xl group-hover:underline">{category.name}</h2>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {category.availableCount} {category.availableCount === 1 ? "work" : "works"}
                  </span>
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{category.description}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
