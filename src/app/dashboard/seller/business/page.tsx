import type { Metadata } from "next";
import SellerOverviewBody from "@/components/dashboard/seller/SellerOverviewBody";

export const metadata: Metadata = { title: "Business overview" };

export default async function BusinessOverview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range = "30d" } = await searchParams;
  return <SellerOverviewBody range={range} base="/dashboard/seller" title="Business overview" />;
}
