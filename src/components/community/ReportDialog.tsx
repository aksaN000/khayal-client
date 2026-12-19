"use client";

import { Flag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { REPORT_REASONS } from "@/lib/community";
import { useMyStudios } from "@/lib/studio";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { useLoginGate } from "./useLoginGate";

export default function ReportDialog({
  targetType,
  targetId,
  label = "Report",
  className,
  labelClassName,
  ownerId,
  open: openFrom,
  onOpenChange,
  actAs,
}: {
  targetType: "post" | "comment" | "user" | "listing" | "message" | "collection";
  targetId: string;
  label?: string;
  className?: string;
  labelClassName?: string;
  ownerId?: string;
  // opened from a menu elsewhere (a message's More menu): no button of its own
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  // the studio whose inbox the report comes from
  actAs?: string | null;
}) {
  const { requireLogin, userId } = useLoginGate();
  const studios = useMyStudios(Boolean(userId && ownerId));
  const [ownOpen, setOwnOpen] = useState(false);
  const controlled = openFrom !== undefined;
  const open = controlled ? openFrom : ownOpen;
  const setOpen = (next: boolean) => (controlled ? onOpenChange?.(next) : setOwnOpen(next));
  const [reason, setReason] = useState<string>("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const result = await sendJson<null>("/reports", "POST", { targetType, targetId, reason, ...(note.trim() ? { note: note.trim() } : {}) }, actAs);
      void result;
      toast.success("Thank you. Our team will look at it, usually within a day.");
      setOpen(false);
      setReason("");
      setNote("");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (ownerId && (userId === ownerId || studios?.some((studio) => studio._id === ownerId))) return null;

  return (
    <>
      {!controlled && (
        <button type="button" onClick={() => requireLogin() && setOpen(true)} className={cn("flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground", className)}>
          <Flag className="size-4" aria-hidden /> <span className={labelClassName}>{label}</span>
        </button>
      )}
      <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>What is wrong?</DialogTitle>
            <DialogDescription>Reports are private. Our team reviews each one and may hide the content or suspend the account.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2" role="radiogroup" aria-label="Reason">
            {REPORT_REASONS.map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={reason === item.value}
                onClick={() => setReason(item.value)}
                className={cn("rounded-xl border px-4 py-2.5 text-left text-sm", reason === item.value ? "border-primary bg-primary/5 font-semibold" : "hover:border-foreground/30")}
              >
                {item.label}
              </button>
            ))}
          </div>
          <Textarea value={note} onChange={(event) => setNote(event.target.value.slice(0, 500))} rows={3} placeholder="Anything that helps us understand (optional)" aria-label="Note" />
          <DialogFooter>
            <Button variant="ghost" className="rounded-full" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button className="rounded-full" onClick={submit} disabled={!reason || busy}>
              {busy ? "Sending..." : "Send report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
