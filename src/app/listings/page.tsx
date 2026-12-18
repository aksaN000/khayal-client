import type { Metadata } from "next";
import CollectionView, { type Search } from "@/components/browse/CollectionView";

export const metadata: Metadata = {
  title: "Browse art",
  description: "Explore paintings, prints, textiles and calligraphy from Bangladeshi artists and studios. Search, filter and sort the whole collection.",
};

export default async function ListingsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return <CollectionView params={await searchParams} basePath="/listings" />;
}
