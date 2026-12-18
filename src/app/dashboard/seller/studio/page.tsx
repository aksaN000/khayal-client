import type { Metadata } from "next";
import Link from "next/link";
import StudioForm from "@/components/dashboard/forms/StudioForm";
import { PageTitle } from "@/components/dashboard/ui";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Studio page" };

export default async function StudioPage() {
  const me = await serverFetch<{ _id: string; businessName?: string | null; businessDescription?: string | null; coverImage?: string | null }>("/users/me");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Studio page" description="How collectors see your shop: its name, its story and its cover.">
        <Link href={`/artists/${me._id}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          View studio page
        </Link>
      </PageTitle>
      <StudioForm studio={me} />
    </div>
  );
}
