"use client";

import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/dashboard/ui";
import type { Page } from "@/lib/listing";
import { day, type Order, type Review } from "@/lib/order";
import { useApiData } from "@/lib/use-api-data";
import ReviewCard from "./ReviewCard";

export default function MyReviews() {
  const reviews = useApiData<Page<Review>>("/reviews/mine?limit=50");
  const delivered = useApiData<Page<Order>>("/orders/mine?status=delivered&limit=50");
  const waiting = delivered.data?.items.filter((order) => !order.reviewed) ?? [];

  return (
    <div className="flex flex-col gap-8">
      {waiting.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-sans text-base font-semibold">Waiting for your review</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {waiting.map((order) => (
              <li key={order._id}>
                <Link href={`/dashboard/user/orders/${order._id}`} className="flex items-center gap-4 border bg-card p-4 transition-colors hover:border-primary/50">
                  <span className="relative size-14 shrink-0 bg-mat">{order.listing.image && <Image src={order.listing.image} alt="" fill sizes="56px" className="object-contain p-1" />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-lg italic">{order.listing.title}</span>
                    <span className="block text-sm text-muted-foreground">
                      {order.seller.businessName ?? order.seller.name} · delivered {order.deliveredAt ? day(order.deliveredAt) : ""}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-primary">Review</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-sans text-base font-semibold">Reviews you wrote</h2>
        {reviews.error ? (
          <p className="text-destructive">{reviews.error}</p>
        ) : !reviews.data ? (
          <div className="h-40 animate-pulse bg-soft" />
        ) : reviews.data.items.length === 0 ? (
          <EmptyState icon={Star} title="No reviews yet" text="After a work is delivered you can review the studio or artist. One review per order, shown on their page." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.data.items.map((review) => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
