import type { Metadata } from "next";
import PersonalOverview from "@/components/dashboard/PersonalOverview";
import ShopSnapshot from "@/components/dashboard/seller/ShopSnapshot";
import { currentUser } from "@/lib/require-role";

export const metadata: Metadata = { title: "Dashboard" };

export default async function ArtistOverview() {
  const user = await currentUser("/dashboard/seller");
  return <PersonalOverview artist name={user.name} side={() => <ShopSnapshot />} />;
}
