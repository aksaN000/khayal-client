import type { Metadata } from "next";
import ListingForm from "@/components/dashboard/forms/ListingForm";
import { PageTitle } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/listing";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Add a work" };

export default async function CreateListingPage() {
  const [categories, me] = await Promise.all([
    apiFetch<Category[]>("/categories").catch(() => [] as Category[]),
    serverFetch<{ city?: string | null }>("/users/me").catch(() => ({ city: null })),
  ]);
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Add a work" description="Our team reviews every new work before it goes live, usually within two days." />
      <ListingForm categories={categories} defaultLocation={me.city ?? ""} />
    </div>
  );
}
