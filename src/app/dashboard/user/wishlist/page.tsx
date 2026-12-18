import type { Metadata } from "next";
import Wishlist from "@/components/dashboard/Wishlist";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Wishlist" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Wishlist" description="Works you saved. Sold works stay here so you can find the studio again." />
      <Wishlist />
    </div>
  );
}
