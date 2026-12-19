import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/listing";

export const metadata: Metadata = {
  title: "Categories",
  description: "Miniatures, woodblock prints, kantha, calligraphy, landscapes and more. Find your way into the collection.",
};

export default async function CategoriesPage() {
  const categories = (await apiFetch<Category[]>("/categories").catch(() => [] as Category[])).filter((category) => category.availableCount > 0);

  return (
    <div className="mx-auto page-width px-5 pb-10 sm:px-8">
      <section className="max-w-2xl pb-12 pt-14">
        <h1 className="text-5xl leading-none sm:text-6xl">Ways into the collection</h1>
        <p className="mt-4 text-muted-foreground">
          {categories.length} categories, from Mughal miniatures and nakshi kantha to Japanese woodblocks and early modern painting.
        </p>
      </section>
      {categories.length === 0 ? (
        <p className="bg-mat p-10 text-center text-muted-foreground">Categories will appear here as soon as works are added.</p>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
          {categories.map((category, index) => (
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
