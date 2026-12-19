"use client";

import { Crown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { PersonCard } from "@/lib/community";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";

type Member = { person: PersonCard; owner: boolean; suspended: boolean };

// A studio's people for the team, with a way to hand the studio on when its owner cannot (suspended, or gone quiet).
export default function StudioHandOver({ studioId, onDone }: { studioId: string; onDone: () => void }) {
  const { data, reload } = useApiData<Member[]>(`/studios/${studioId}/people`);
  const [busy, setBusy] = useState<string | null>(null);

  const handOver = async (member: Member) => {
    if (!window.confirm(`Make ${member.person.name} the owner? The current owner keeps every right as a member.`)) return;
    setBusy(member.person._id);
    try {
      await sendJson(`/studios/${studioId}/owner`, "POST", { userId: member.person._id });
      toast.success(`${member.person.name} now owns the studio`);
      reload();
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!data) return <div className="h-20 animate-pulse bg-soft" />;
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-sans text-sm font-semibold">People in the studio</h3>
      <ul className="divide-y border">
        {data.map((member) => (
          <li key={member.person._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate">{member.person.name}</span>
              {member.owner && <Crown className="size-3.5 shrink-0 text-primary" aria-label="Owner" />}
              {member.suspended && <span className="text-xs text-destructive">suspended</span>}
            </span>
            {!member.owner && !member.suspended && (
              <button type="button" disabled={busy === member.person._id} onClick={() => handOver(member)} className="shrink-0 rounded-full border px-3 py-1 text-xs hover:bg-soft disabled:opacity-50">
                Make owner
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
