import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/ui";
import CuratorShows from "@/components/show/CuratorShows";
import { studioFor } from "../studio";

export const metadata: Metadata = { title: "Shows" };

export default async function StudioShowsPage({ params }: PageProps<"/dashboard/studio/[id]/shows">) {
  const { id } = await params;
  const studio = await studioFor(id, "shows");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Shows" description={`Shows curated by ${studio.name}, online or at its own space.`} />
      <CuratorShows curator={studio.name} />
    </div>
  );
}
