import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/dashboard/ui";
import CuratorShows from "@/components/show/CuratorShows";
import { studioProfile } from "../studio";

export const metadata: Metadata = { title: "Shows" };

export default async function StudioShowsPage({ params }: PageProps<"/dashboard/studio/[id]/shows">) {
  const { id } = await params;
  const studio = await studioProfile(id);
  if (!studio.me.permissions.includes("shows")) notFound();
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Shows" description={`Shows curated by ${studio.name}, online or at its own space.`} />
      <CuratorShows curator={studio.name} />
    </div>
  );
}
