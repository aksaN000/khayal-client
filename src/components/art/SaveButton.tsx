"use client";

import { Heart } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { recordSaved, useSavedOverride } from "@/lib/live-state";
import { savedIds, toggleSaved } from "@/lib/wishlist";

export default function SaveButton({ listingId, className }: { listingId: string; className?: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [loaded, setSaved] = useState(false);
  const override = useSavedOverride(listingId);
  const saved = override ?? loaded;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session) return;
    let active = true;
    savedIds().then((ids) => active && setSaved(ids.has(listingId)));
    return () => {
      active = false;
    };
  }, [session, listingId]);

  const onClick = async () => {
    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    setBusy(true);
    try {
      const next = await toggleSaved(listingId, saved);
      recordSaved(listingId, next);
      toast.success(next ? "Saved for later" : "Removed from your saved works");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={saved}
      className={cn("flex h-12 items-center justify-center gap-2 rounded-full border px-6 font-semibold transition-colors hover:bg-soft max-sm:flex-1", className)}
    >
      <Heart className={cn("size-4 transition-colors", saved && "fill-primary text-primary")} aria-hidden />
      {saved ? "Saved" : "Save"}
    </button>
  );
}
