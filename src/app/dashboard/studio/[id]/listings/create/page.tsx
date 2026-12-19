import type { Metadata } from "next";
import ListingForm from "@/components/dashboard/forms/ListingForm";
import { PageTitle } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/listing";
import { studioFor } from "../../studio";

export const metadata: Metadata = { title: "Add a work" };

export default async function StudioCreateWorkPage({ params }: PageProps<"/dashboard/studio/[id]/listings/create">) {
  const { id } = await params;
  const [categories, studio] = await Promise.all([apiFetch<Category[]>("/categories").catch(() => [] as Category[]), studioFor(id, "works")]);
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title={`Add a work to ${studio.name}`} description="Our team reviews every new work before it goes live, usually within two days." />
      <ListingForm categories={categories} defaultLocation={studio.city ?? ""} />
    </div>
  );
}
