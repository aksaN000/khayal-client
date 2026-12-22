"use client";

import { Heart, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import { bylineOf, type Listing, taka, thumbOf } from "@/lib/listing";
import { useApiData } from "@/lib/use-api-data";
import { recordSaved } from "@/lib/live-state";
import { toggleSaved } from "@/lib/wishlist";

export default function Wishlist() {
  const { data, error, reload } = useApiData<Listing[]>("/wishlist");
  const [removing, setRemoving] = useState<string | null>(null);

  const remove = async (work: Listing) => {
    setRemoving(work._id);
    try {
      await toggleSaved(work._id, true);
      recordSaved(work._id, false);
      toast.success(`Removed “${work.title}” from your saved works`);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setRemoving(null);
    }
  };

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <div className="h-64 animate-pulse bg-soft" />;
  if (data.length === 0) {
    return (
      <EmptyState icon={Heart} title="Nothing saved yet" text="Tap Save on any work you love and it waits for you here.">
        <Link href="/listings" className="flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">
          Explore the collection
        </Link>
      </EmptyState>
    );
  }

  const available = data.filter((work) => work.status === "approved");
  const sold = data.filter((work) => work.status === "sold").length;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        {data.length} saved · {available.length} still available, together {taka(available.reduce((sum, work) => sum + work.price, 0))}
        {sold > 0 ? ` · ${sold} found a home with someone else` : ""}
      </p>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5">
        {data.map((work) => {
          const isSold = work.status === "sold";
          return (
            <li key={work._id} className="group relative">
              <Link href={`/listings/${work._id}`} className="block">
                <span className="relative block aspect-square bg-mat">
                  <Image src={thumbOf(work.images[0])} alt={work.title} fill sizes="(min-width: 1280px) 20vw, 45vw" className="object-contain p-4" />
                  {isSold && (
                    <span className="absolute left-2 top-2">
                      <StatusBadge tone="muted">Sold</StatusBadge>
                    </span>
                  )}
                </span>
                <span className="mt-2 block truncate font-display text-lg italic group-hover:text-primary">{work.title}</span>
                <span className="block truncate text-sm text-muted-foreground">{bylineOf(work)}</span>
                <span className="mt-0.5 flex justify-between text-sm">
                  <span className={isSold ? "text-muted-foreground line-through" : ""}>{taka(work.price)}</span>
                  {!isSold && <span className="font-semibold text-primary">Collect</span>}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => remove(work)}
                disabled={removing === work._id}
                aria-label={`Remove ${work.title} from saved works`}
                className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/90 shadow-sm transition-opacity focus-visible:opacity-100 group-hover:opacity-100 sm:opacity-0"
              >
                <X className="size-4" />
              </button>
              {isSold && (
                <Link href={`/artists/${work.sellerId}`} className="mt-1 block text-xs text-primary hover:underline">
                  {work.seller.businessName ? "See more from this studio" : `See more from ${work.seller.name}`}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
