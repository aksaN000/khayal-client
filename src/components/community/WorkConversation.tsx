"use client";

import { useEffect, useState } from "react";
import { authedFetch } from "@/lib/use-api";
import AppreciateButton from "./AppreciateButton";
import Comments from "./Comments";
import ReportDialog from "./ReportDialog";
import { useLoginGate } from "./useLoginGate";

export default function WorkConversation({ listingId, sellerId, appreciationCount, sellerKind = "studio" }: { listingId: string; sellerId: string; appreciationCount: number; sellerKind?: "studio" | "artist" }) {
  const { session } = useLoginGate();
  const [mine, setMine] = useState<boolean | null>(null);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!session) return;
    let active = true;
    authedFetch<string[]>(`/appreciations/mine?targetType=listing&ids=${listingId}`)
      .then((ids) => active && setMine(ids.includes(listingId)))
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [session, listingId]);

  return (
    <section id="comments" className="grid scroll-mt-24 gap-10 border-t py-16 lg:grid-cols-[1fr_1.4fr]">
      <div className="flex flex-col gap-4">
        <h2 className="text-4xl">Questions and notes</h2>
        <p className="text-muted-foreground">
          {count === null || count === 0
            ? `Public questions about this work, answered by the ${sellerKind} for everyone to see. Answers from the ${sellerKind} are marked.`
            : `${count} message${count === 1 ? "" : "s"} so far. Answers from the ${sellerKind} are marked.`}
        </p>
        <div className="flex items-center gap-6">
          <AppreciateButton key={String(mine)} targetType="listing" targetId={listingId} count={appreciationCount} appreciated={Boolean(mine)} />
          <ReportDialog targetType="listing" targetId={listingId} ownerId={sellerId} label="Report this work" />
        </div>
      </div>
      <Comments targetType="listing" targetId={listingId} onCount={setCount} ownerId={sellerId} ownerLabel={sellerKind === "studio" ? "Studio" : "Artist"} placeholder={`Ask the ${sellerKind} a question, or share what this work makes you feel`} />
    </section>
  );
}
