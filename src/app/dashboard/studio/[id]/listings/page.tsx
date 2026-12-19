import { ImagePlus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import MyWorks from "@/components/dashboard/seller/MyWorks";
import { PageTitle } from "@/components/dashboard/ui";
import { studioFor } from "../studio";

export const metadata: Metadata = { title: "Studio works" };

export default async function StudioWorksPage({ params }: PageProps<"/dashboard/studio/[id]/listings">) {
  const { id } = await params;
  const studio = await studioFor(id, "works");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Works" description={`Everything ${studio.name} offers on Khayal, with its review status and views.`}>
        <Link href={`/dashboard/studio/${id}/listings/create`} className="flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground">
          <ImagePlus className="size-4" aria-hidden /> Add a work
        </Link>
      </PageTitle>
      <Suspense>
        <MyWorks />
      </Suspense>
    </div>
  );
}
