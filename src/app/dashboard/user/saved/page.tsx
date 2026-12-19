import type { Metadata } from "next";
import MyCollections from "@/components/collections/MyCollections";
import Wishlist from "@/components/dashboard/Wishlist";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Saved" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Saved" description="Your collections and the works you kept. Sold works stay here so you can find the studio again." />
      <MyCollections />
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl">Saved works</h2>
        <Wishlist />
      </div>
    </div>
  );
}
