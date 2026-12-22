"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

// A yes-or-no check before an action that changes what people see, for the actions that need no written reason.
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  danger = false,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<unknown> | void | null;
}) {
  const [busy, setBusy] = useState(false);
  // the words stay as they were while the dialog fades out, after the caller has cleared what it was about
  const [kept, setKept] = useState({ title, description, confirmLabel });
  if (open && (kept.title !== title || kept.description !== description || kept.confirmLabel !== confirmLabel)) setKept({ title, description, confirmLabel });
  // anything that deletes, removes, bans or cancels is red, whether or not the caller said so
  const destructive = danger || /^(delete|remove|ban|cancel|close|unpublish|take down)/i.test(confirmLabel);
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{open ? title : kept.title}</AlertDialogTitle>
          <AlertDialogDescription>{open ? description : kept.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            className={cn(destructive && "bg-destructive text-white hover:bg-destructive/90")}
            onClick={async (event) => {
              event.preventDefault();
              setBusy(true);
              try {
                await onConfirm();
              } finally {
                setBusy(false);
                onClose();
              }
            }}
          >
            {open ? confirmLabel : kept.confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
