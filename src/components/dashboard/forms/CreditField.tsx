"use client";

import { useEffect, useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authedFetch } from "@/lib/use-api";

export type Credit = { userId: string | null; name: string } | null;
type Team = { members: { person: { _id: string; name: string }; roleName: string }[] };

const selectClass = "h-11 w-full rounded-full border border-foreground/35 bg-background px-4 text-base outline-none md:text-sm focus-visible:ring-2 focus-visible:ring-ring";

// Who made a studio's work: the studio itself, one of its people, or an artist who is not on Khayal.
export default function CreditField({ studioId, value, onChange }: { studioId: string; value: Credit; onChange: (credit: Credit) => void }) {
  const [team, setTeam] = useState<Team["members"]>([]);
  useEffect(() => {
    authedFetch<Team>(`/studios/${studioId}/team`)
      .then((data) => setTeam(data.members))
      .catch(() => setTeam([]));
  }, [studioId]);

  const choice = !value ? "studio" : value.userId ?? "other";
  return (
    <Field>
      <FieldLabel htmlFor="credit">Made or printed by</FieldLabel>
      <select
        id="credit"
        className={selectClass}
        value={choice}
        onChange={(event) => {
          const next = event.target.value;
          if (next === "studio") onChange(null);
          else if (next === "other") onChange({ userId: null, name: value && !value.userId ? value.name : "" });
          else onChange({ userId: next, name: team.find((m) => m.person._id === next)?.person.name ?? "" });
        }}
      >
        <option value="studio">The studio</option>
        {team.map((m) => (
          <option key={m.person._id} value={m.person._id}>
            {m.person.name} ({m.roleName})
          </option>
        ))}
        <option value="other">An artist who is not on Khayal</option>
      </select>
      {choice === "other" && <Input aria-label="Artist's name" value={value?.name ?? ""} onChange={(event) => onChange({ userId: null, name: event.target.value })} placeholder="The artist's name" maxLength={80} />}
      <FieldDescription>Shown as &ldquo;Made by&rdquo; on originals and &ldquo;Printed by&rdquo; on prints. Works credited to someone in the studio also appear on their profile.</FieldDescription>
    </Field>
  );
}
