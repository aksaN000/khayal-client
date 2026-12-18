"use client";

import { ShieldBan } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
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
import { sendJson } from "@/lib/use-api";
import { useLoginGate } from "./useLoginGate";

export default function BlockButton({ userId, name, blocked }: { userId: string; name: string; blocked: boolean }) {
  const router = useRouter();
  const { session, userId: me } = useLoginGate();
  const [open, setOpen] = useState(false);
  if (!session || me === userId) return null;

  const run = async () => {
    try {
      await sendJson(`/users/${userId}/block`, blocked ? "DELETE" : "POST");
      toast.success(blocked ? `${name} is unblocked` : `${name} is blocked`);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => (blocked ? run() : setOpen(true))}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ShieldBan className="size-4" aria-hidden /> {blocked ? "Unblock" : "Block"}
      </button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              They will not be able to see your profile or posts, follow you or comment on your posts, and you will stop seeing theirs. Any follows between you are removed. They are not told,
              and you can unblock them any time in Settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={run}>Block</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
