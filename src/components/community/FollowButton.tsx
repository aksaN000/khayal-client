"use client";

import { useState } from "react";
import { toast } from "sonner";
import { recordFollow, useFollowing } from "@/lib/live-state";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useLoginGate } from "./useLoginGate";

// name: who is followed, read by screen readers after the visible word ("Follow Nadia Rahman")
export default function FollowButton({ userId, following, size = "md", variant = "pill", onChange, name }: { userId: string; following: boolean; size?: "sm" | "md"; variant?: "pill" | "text"; onChange?: (following: boolean) => void; name?: string }) {
  const { requireLogin, userId: me } = useLoginGate();
  const on = useFollowing(userId, following);
  const [busy, setBusy] = useState(false);
  if (me === userId) return null;

  const toggle = async () => {
    if (!requireLogin() || busy) return;
    setBusy(true);
    try {
      await sendJson(`/follows/${userId}`, on ? "DELETE" : "POST");
      recordFollow(userId, !on);
      onChange?.(!on);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (variant === "text") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={on}
        className={cn("-my-2 shrink-0 py-2 text-sm font-semibold disabled:opacity-60", on ? "text-muted-foreground hover:text-foreground" : "text-primary hover:underline")}
      >
        {on ? "Following" : "Follow"}
        {name && <span className="sr-only"> {name}</span>}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={on}
      className={cn(
        "shrink-0 rounded-full font-semibold transition-colors disabled:opacity-60",
        size === "sm" ? "h-8 px-3.5 text-[13px]" : "h-11 px-6",
        on ? "border bg-background text-foreground hover:bg-soft" : "bg-primary text-primary-foreground hover:opacity-90",
      )}
    >
      {on ? "Following" : "Follow"}
        {name && <span className="sr-only"> {name}</span>}
    </button>
  );
}
