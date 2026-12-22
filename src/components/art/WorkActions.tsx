"use client";

import { Info } from "lucide-react";
import Link from "next/link";
import SaveButton from "@/components/art/SaveButton";
import AddToCollection from "@/components/collections/AddToCollection";
import { useLoginGate } from "@/components/community/useLoginGate";
import MessageButton from "@/components/messages/MessageButton";
import { useSession } from "@/lib/auth-client";
import { isDemoEmail } from "@/lib/auth-errors";
import { canIn, useMyStudios } from "@/lib/studio";

type Props = { title?: string; listingId: string; sellerId: string; kind: "print" | "original"; live: boolean; sold: boolean; sampleOnly: boolean; askLabel: string; saveable?: boolean };

const primary = "flex h-12 flex-1 items-center max-sm:basis-full justify-center whitespace-nowrap rounded-full bg-primary px-6 sm:px-8 font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:flex-none";

export default function WorkActions({ title = "this work", listingId, sellerId, kind, live, sold, sampleOnly: demoShop, askLabel, saveable = true }: Props) {
  const { userId } = useLoginGate();
  // the page is shared by everyone, so it learns here whether this visitor is a demo account that may try the demo shops
  const { data: session } = useSession();
  const sampleOnly = demoShop && !isDemoEmail(session?.user.email);
  const studios = useMyStudios(Boolean(userId));
  const studio = studios?.find((item) => item._id === sellerId);
  const manageHref = userId === sellerId ? `/dashboard/seller/listings/${listingId}/edit` : canIn(studio, "works") ? `/dashboard/studio/${sellerId}/listings/${listingId}/edit` : null;
  const inside = userId === sellerId || Boolean(studio);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {manageHref ? (
          <Link href={manageHref} className={primary}>
            Edit this work
          </Link>
        ) : live && !inside && !sampleOnly ? (
          <Link href={`/checkout/${listingId}`} className={primary}>
            {kind === "print" ? "Collect a print" : "Collect this work"}
          </Link>
        ) : null}
        {!inside && saveable && (live || sold) && <SaveButton listingId={listingId} />}
        {!inside && saveable && (live || sold) && <AddToCollection listingId={listingId} title={title} />}
        {/* on a phone: Collect, then Save with the collection button, then asking the studio, each a full row */}
        {!inside && <MessageButton userId={sellerId} workId={listingId} label={askLabel} className="h-12 max-sm:basis-full" />}
      </div>
      {live && sampleOnly && !inside && (
        <p className="flex max-w-md gap-2 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            This shop belongs to a shared demo account, and every visitor can see its orders, so only the demo explorer can buy from it.{" "}
            Log in as the demo explorer to try it, or collect from{" "}
            <Link href="/listings" className="font-semibold text-primary underline-offset-4 hover:underline">
              the other studios
            </Link>{" "}
            in test mode.
          </span>
        </p>
      )}
      {inside && !manageHref && <p className="text-sm text-muted-foreground">This work belongs to a studio you are part of.</p>}
    </div>
  );
}
