import type { Metadata } from "next";
import Link from "next/link";
import { ShopForm } from "@/components/dashboard/forms/StudioForm";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Shop settings" };

export default async function ShopSettingsPage() {
  const me = await serverFetch<{ _id: string; name: string; businessDescription?: string | null; coverImage?: string | null }>("/users/me");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Shop settings" description={`Works you offer under your own name, ${me.name}, live on your artist profile.`}>
        <Link href={`/people/${me._id}?tab=works`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          View my works
        </Link>
      </PageTitle>
      <ShopForm shop={me} />
      <p className="max-w-2xl text-sm text-muted-foreground">
        Want a studio with its own page and a team?{" "}
        <Link href="/dashboard/studios" className="font-semibold text-primary underline-offset-4 hover:underline">
          Open a studio
        </Link>
        . Your own shop stays as it is.
      </p>
    </div>
  );
}
