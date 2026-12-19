import type { Metadata } from "next";
import SellerOverviewBody from "@/components/dashboard/seller/SellerOverviewBody";
import StudioMemberHome from "@/components/dashboard/studio/StudioMemberHome";
import { studioProfile } from "./studio";

export const metadata: Metadata = { title: "Studio dashboard" };

export default async function StudioOverview({ params, searchParams }: PageProps<"/dashboard/studio/[id]">) {
  const [{ id }, { range }] = await Promise.all([params, searchParams]);
  const studio = await studioProfile(id);
  // a paused studio has no numbers to show; its people can still see the team and leave
  if (studio.suspended || !studio.me.permissions.includes("orders")) return <StudioMemberHome studio={studio} />;
  return <SellerOverviewBody range={typeof range === "string" ? range : "30d"} base={`/dashboard/studio/${id}`} title={studio.name} studioId={id} rights={studio.me.permissions} />;
}
