"use client";

import { useState } from "react";
import { toast } from "sonner";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useLoginGate } from "./useLoginGate";

export default function FollowButton({ userId, following, size = "md", onChange }: { userId: string; following: boolean; size?: "sm" | "md"; onChange?: (following: boolean) => void }) {
  const { requireLogin, userId: me } = useLoginGate();
  const [on, setOn] = useState(following);
  const [busy, setBusy] = useState(false);
  if (me === userId) return null;

  const toggle = async () => {
    if (!requireLogin() || busy) return;
    setBusy(true);
    try {
      await sendJson(`/follows/${userId}`, on ? "DELETE" : "POST");
      setOn(!on);
      onChange?.(!on);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={on}
      className={cn(
        "shrink-0 rounded-full font-medium transition-colors disabled:opacity-60",
        size === "sm" ? "h-9 px-4 text-[13px]" : "h-11 px-6",
        on ? "border bg-background text-foreground hover:bg-soft" : "bg-primary text-primary-foreground hover:opacity-90",
      )}
    >
      {on ? "Following" : "Follow"}
    </button>
  );
}
