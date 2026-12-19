import type { Metadata } from "next";
import SellerOverviewBody from "@/components/dashboard/seller/SellerOverviewBody";
import { studioProfile } from "./studio";

export const metadata: Metadata = { title: "Studio dashboard" };

export default async function StudioOverview({ params, searchParams }: PageProps<"/dashboard/studio/[id]">) {
  const [{ id }, { range }] = await Promise.all([params, searchParams]);
  const studio = await studioProfile(id);
  return <SellerOverviewBody range={typeof range === "string" ? range : "30d"} base={`/dashboard/studio/${id}`} title={studio.name} studioId={id} />;
}
