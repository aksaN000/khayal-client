"use client";

import { Sparkle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { recordAppreciation, useAppreciation } from "@/lib/live-state";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useLoginGate } from "./useLoginGate";

export default function AppreciateButton({ targetType, targetId, count, appreciated, className }: { targetType: "post" | "listing"; targetId: string; count: number; appreciated: boolean; className?: string }) {
  const { requireLogin } = useLoginGate();
  const key = `${targetType}:${targetId}`;
  const state = useAppreciation(key, { on: appreciated, count });
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!requireLogin() || busy) return;
    const before = state;
    recordAppreciation(key, !state.on, Math.max(0, state.count + (state.on ? -1 : 1)));
    setBusy(true);
    try {
      const result = await sendJson<{ appreciated: boolean; count: number }>("/appreciations/toggle", "POST", { targetType, targetId });
      recordAppreciation(key, result.appreciated, result.count);
    } catch (error) {
      recordAppreciation(key, before.on, before.count);
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={state.on}
      // the name keeps the visible count, so voice control matches what is on screen
      aria-label={`${state.on ? "Remove appreciation" : "Appreciate"}${state.count > 0 ? `, ${state.count}` : ""}`}
      className={cn("group flex items-center gap-1.5 text-sm transition-colors", state.on ? "text-primary" : "text-muted-foreground hover:text-foreground", className)}
    >
      <Sparkle className={cn("size-5 transition-transform group-active:scale-125", state.on && "fill-primary")} aria-hidden />
      <span className="tabular-nums">{state.count > 0 ? state.count : "Appreciate"}</span>
    </button>
  );
}
