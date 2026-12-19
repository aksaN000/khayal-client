import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingForm from "@/components/dashboard/forms/ListingForm";
import { PageTitle } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import type { Category, Listing } from "@/lib/listing";
import { serverFetch } from "@/lib/server-api";
import { actAsHeader } from "@/lib/workspace";
import { studioFor } from "../../../studio";

export const metadata: Metadata = { title: "Edit work" };

export default async function StudioEditWorkPage({ params }: PageProps<"/dashboard/studio/[id]/listings/[workId]/edit">) {
  const { id, workId } = await params;
  await studioFor(id, "works");
  const [listing, categories] = await Promise.all([
    serverFetch<Listing>(`/listings/${workId}`, { headers: actAsHeader(id) }).catch(() => null),
    apiFetch<Category[]>("/categories").catch(() => [] as Category[]),
  ]);
  if (!listing || listing.sellerId !== id) notFound();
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
