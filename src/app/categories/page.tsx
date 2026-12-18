import type { Metadata } from "next";
import CategoryGrid from "@/components/categories/CategoryGrid";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/listing";

export const metadata: Metadata = {
  title: "Categories",
  description: "Miniatures, woodblock prints, kantha, calligraphy, landscapes and more. Find your way into the collection.",
};

export default async function CategoriesPage() {
  const categories = (await apiFetch<Category[]>("/categories").catch(() => [] as Category[])).filter((category) => category.availableCount > 0);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-10 sm:px-8">
      <section className="max-w-2xl pb-12 pt-14">
        <h1 className="text-5xl leading-none sm:text-6xl">Ways into the collection</h1>
        <p className="mt-4 text-muted-foreground">
          {categories.length} categories, from Mughal miniatures and nakshi kantha to Japanese woodblocks and early modern painting.
        </p>
      </section>
      {categories.length === 0 ? (
        <p className="bg-mat p-10 text-center text-muted-foreground">Categories will appear here as soon as works are added.</p>
      ) : (
        <CategoryGrid categories={categories} />
      )}
    </div>
  );
}
