"use client";

import { Bell, BellRing } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLoginGate } from "@/components/community/useLoginGate";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

// Upcoming shows only: one notification on opening day, then the reminder is gone.
export default function RemindButton({ showId, reminded: initial, opens, tone = "light", className }: { showId: string; reminded: boolean; opens: string; tone?: "light" | "dark"; className?: string }) {
  const { requireLogin } = useLoginGate();
  const [reminded, setReminded] = useState(initial);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!requireLogin() || busy) return;
    setBusy(true);
    try {
      const result = await sendJson<{ reminded: boolean }>(`/shows/${showId}/remind`, "POST");
      setReminded(result.reminded);
      toast.success(result.reminded ? `We will tell you when it opens, ${opens}.` : "Reminder removed");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const Icon = reminded ? BellRing : Bell;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={reminded}
      disabled={busy}
      className={cn(
        "flex h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors disabled:opacity-60",
        tone === "dark"
          ? reminded
            ? "bg-white/15 text-white ring-1 ring-white/40"
            : "bg-white text-[#14110f] hover:bg-white/90"
          : reminded
            ? "border border-primary/40 bg-primary/10 text-primary"
            : "bg-primary text-primary-foreground hover:opacity-90",
        className,
      )}
    >
      <Icon className="size-4" aria-hidden /> {reminded ? "We will remind you" : "Remind me"}
    </button>
  );
}
