import { Brush, Heart, ReceiptText, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ArtworkCard from "@/components/art/ArtworkCard";
import { PageTitle, Panel, StatCard } from "@/components/dashboard/ui";
import type { Listing } from "@/lib/listing";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Dashboard" };

export default async function UserOverview() {
  const user = await currentUser("/dashboard/user");
  const saved = await serverFetch<Listing[]>("/wishlist").catch(() => [] as Listing[]);
  const first = user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title={`Welcome, ${first}`} description="Your orders, the works you saved, and your reviews, all in one place." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ReceiptText} label="Orders placed" value="0" hint="See all orders" href="/dashboard/user/orders" />
        <StatCard icon={Heart} label="Saved works" value={String(saved.length)} hint="Open your wishlist" href="/dashboard/user/wishlist" />
        <StatCard icon={Star} label="Reviews written" value="0" hint="See your reviews" href="/dashboard/user/reviews" />
        <StatCard icon={Brush} label="Are you an artist?" value="Apply" hint="Open your studio" href="/dashboard/user/become-seller" />
      </div>
      <Panel
        title="Recently saved"
        action={
          <Link href="/dashboard/user/wishlist" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Wishlist
          </Link>
        }
      >
        {saved.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">
            Nothing saved yet. Tap Save on any work you love and it will wait for you here.{" "}
            <Link href="/listings" className="font-semibold text-primary hover:underline">
              Browse the collection
            </Link>
          </p>
        ) : (
          <div className="grid gap-x-6 gap-y-10 p-5 sm:grid-cols-2 xl:grid-cols-4">
            {saved.slice(0, 4).map((work) => (
              <ArtworkCard key={work._id} listing={work} />
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
