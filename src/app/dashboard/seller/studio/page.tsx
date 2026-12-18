import type { Metadata } from "next";
import Link from "next/link";
import StudioForm from "@/components/dashboard/forms/StudioForm";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Shop settings" };

export default async function ShopSettingsPage() {
  const me = await serverFetch<{ _id: string; name: string; businessName?: string | null; businessDescription?: string | null; coverImage?: string | null }>("/users/me");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Shop settings" description="Sell under your own name, or under a studio name with its own page.">
        <Link href={me.businessName ? `/artists/${me._id}` : `/people/${me._id}?tab=works`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          View my shop
        </Link>
      </PageTitle>
      <StudioForm studio={me} ownName={me.name} />
    </div>
  );
}
