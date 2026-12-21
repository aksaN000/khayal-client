import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import CheckoutForm from "@/components/orders/CheckoutForm";
import { ApiError, apiFetch } from "@/lib/api";
import { artistOf, type Listing, sizeLabel, taka, thumbOf } from "@/lib/listing";
import type { PaymentMethod, ShippingAddress } from "@/lib/order";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

function Notice({ title, text, listingId }: { title: string; text: string; listingId: string }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-5 py-24 text-center">
      <h1 className="text-4xl">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      <Link href={`/listings/${listingId}`} className="mt-2 rounded-full border px-6 py-2.5 font-semibold hover:bg-soft">
        Back to the work
      </Link>
    </div>
  );
}

export default async function CheckoutPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  const user = await currentUser(`/checkout/${listingId}`);
  const listing = await serverFetch<Listing & { hold?: { orderId: string; until: string } | null }>(`/listings/${listingId}`).catch((error) => {
    if (error instanceof ApiError && [400, 404].includes(error.status)) return null;
    throw error;
  });
  if (!listing) notFound();
  if (listing.sellerId === user.id) redirect(`/listings/${listingId}`);

  if (user.role === "admin") {
    return <Notice listingId={listingId} title="Admins cannot buy" text="Admin accounts look after the platform. Log in with an explorer or artist account to collect a work." />;
  }
  if (listing.status === "sold") {
    return <Notice listingId={listingId} title="This work has found a home" text="Someone collected it already. The studio may have similar works on their page." />;
  }
  if (listing.status !== "approved" && !(listing.status === "reserved" && listing.madeFor?.you)) notFound();

  const [profile, methods, lastOrder] = await Promise.all([
    serverFetch<Partial<ShippingAddress> & { name: string; phone?: string | null; address?: string | null; city?: string | null }>("/users/me").catch(() => null),
    apiFetch<Record<PaymentMethod, boolean>>("/payments/methods").catch(() => ({ stripe: true, sslcommerz: false })),
    // the profile has no phone field, so the number from the last order saves typing it again
    serverFetch<{ items: { shippingAddress?: Partial<ShippingAddress> }[] }>("/orders/mine?limit=1&sort=newest").catch(() => null),
  ]);
  const lastShipping = lastOrder?.items[0]?.shippingAddress;
  const studio = listing.seller.businessName ?? listing.seller.name;
  const total = listing.price + listing.deliveryFee;

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-20 pt-10 sm:px-8">
      <Link href={`/listings/${listingId}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Back to the work
      </Link>
      <h1 className="mt-6 text-5xl">Bring it home</h1>
      <p className="mt-2 text-muted-foreground">Two short steps: where it should go, and how you would like to pay.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Suspense>
          <CheckoutForm
            testPayments={(await getSite()).testPayments}
            listingId={listingId}
            available={methods}
            defaults={{ name: profile?.name ?? user.name, phone: profile?.phone || lastShipping?.phone || "", address: profile?.address ?? "", city: profile?.city ?? "" }}
          />
        </Suspense>

        <aside className="h-fit border bg-card lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] bg-mat">
            <Image src={thumbOf(listing.images[0])} alt={listing.title} fill sizes="380px" className="object-contain p-6" />
          </div>
          <div className="flex flex-col gap-4 p-6">
            <div>
              <p className="font-display text-2xl italic leading-snug">{listing.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {listing.original ? `After ${artistOf(listing)} · ` : ""}
                {studio}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {listing.kind === "print" ? `Fine-art print, edition of ${listing.editionSize}, numbered when you pay` : "One original"} · {sizeLabel(listing)} · {listing.framed ? "framed" : "unframed"}
              </p>
            </div>
            <dl className="flex flex-col gap-2 border-t pt-4 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">The work</dt>
                <dd>{taka(listing.price)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery from {listing.location}</dt>
                <dd>{taka(listing.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t pt-3 text-lg font-semibold">
                <dt>Total</dt>
                <dd>{taka(total)}</dd>
              </div>
            </dl>
            <p className="flex gap-2.5 text-sm text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
              Cancel any time before it ships for a full refund. Report a problem within 48 hours of delivery.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
