"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { refreshStudios } from "@/lib/studio";
import { sendJson } from "@/lib/use-api";

export default function InviteActions({ inviteId, studioName }: { inviteId: string; studioName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const answer = async (accept: boolean) => {
    setBusy(true);
    try {
      const studio = await sendJson<{ _id: string } | null>(`/studios/invites/${inviteId}/${accept ? "accept" : "decline"}`, "POST");
      toast.success(accept ? `Welcome to ${studioName}` : "Invitation declined");
      await refreshStudios();
      if (accept && studio) router.push(`/dashboard/studio/${studio._id}`);
      else router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <div className="flex gap-2">
      <Button className="rounded-full" disabled={busy} onClick={() => answer(true)}>
        Accept
      </Button>
      <Button variant="outline" className="rounded-full" disabled={busy} onClick={() => answer(false)}>
        Decline
      </Button>
    </div>
  );
}
