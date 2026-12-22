"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function ReasonDialog({
  open,
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  // the words stay as they were while the dialog fades out, after the caller has cleared what it was about
  const [kept, setKept] = useState({ title, description });
  if (open && (kept.title !== title || kept.description !== description)) setKept({ title, description });
  const valid = reason.trim().length >= 5;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setReason("");
          onClose();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{open ? title : kept.title}</DialogTitle>
          <DialogDescription>{open ? description : kept.description}</DialogDescription>
        </DialogHeader>
        <label htmlFor="reason" className="text-sm font-medium">
          Reason the person will see
        </label>
        <Textarea id="reason" value={reason} onChange={(event) => setReason(event.target.value)} rows={4} placeholder="Be specific and kind, so they know what to change." />
        {!valid && reason.length > 0 && <p className="text-sm text-destructive">Write at least 5 characters.</p>}
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="bg-destructive text-white hover:bg-destructive/90"
            disabled={!valid || busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm(reason.trim());
                setReason("");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
