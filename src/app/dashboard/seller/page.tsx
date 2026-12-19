import type { Metadata } from "next";
import SellerOverviewBody from "@/components/dashboard/seller/SellerOverviewBody";
import { currentUser } from "@/lib/require-role";

export const metadata: Metadata = { title: "Artist dashboard" };

export default async function SellerOverview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const [{ range = "30d" }, user] = await Promise.all([searchParams, currentUser("/dashboard/seller")]);
  return <SellerOverviewBody range={range} base="/dashboard/seller" title={`Your shop, ${user.name.split(" ")[0]}`} />;
}
