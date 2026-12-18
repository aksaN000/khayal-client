import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingForm from "@/components/dashboard/forms/ListingForm";
import { PageTitle } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import type { Category, Listing } from "@/lib/listing";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Edit work" };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser(`/dashboard/seller/listings/${id}/edit`);
  const [listing, categories] = await Promise.all([
    serverFetch<Listing>(`/listings/${id}`).catch(() => null),
    apiFetch<Category[]>("/categories").catch(() => [] as Category[]),
  ]);
  if (!listing || listing.sellerId !== user.id) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageTitle
        title={`Edit "${listing.title}"`}
        description={
          listing.status === "sold"
            ? "This work is sold, so it can no longer be changed."
            : "Price, delivery and location changes go live at once. Changing the photos, title, description or details sends the work back for a quick review."
        }
      />
      {listing.status !== "sold" && <ListingForm categories={categories} listing={listing} />}
    </div>
  );
}
