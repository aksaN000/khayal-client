import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CollectionView, { type Search } from "@/components/browse/CollectionView";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/listing";

async function getCategory(slug: string) {
  return apiFetch<Category>(`/categories/${encodeURIComponent(slug)}`).catch(() => null);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  return category ? { title: category.name, description: category.description } : { title: "Category not found" };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Search> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  return <CollectionView params={await searchParams} fixedCategory={category.slug} basePath={`/categories/${category.slug}`} />;
}
