"use client";

import { useState } from "react";
import { toast } from "sonner";
import Audience, { type Rule } from "@/components/dashboard/Audience";
import { sendJson } from "@/lib/use-api";

export default function StudioMessagesSetting({ studioId, initial }: { studioId: string; initial: Rule }) {
  const [value, setValue] = useState<Rule>(initial);
  const change = async (next: Rule) => {
    const before = value;
    setValue(next);
    try {
      await sendJson(`/studios/${studioId}`, "PATCH", { messagesFrom: next });
      toast.success("Saved");
    } catch (error) {
      setValue(before);
      toast.error((error as Error).message);
    }
  };
  return (
    <section className="max-w-2xl border bg-card p-6 sm:p-8">
      <Audience
        label="Who can message the studio"
        value={value}
        onChange={change}
        options={[
          ["everyone", "Everyone"],
          ["following", "People the studio follows"],
          ["nobody", "No one"],
        ]}
        note="This applies to new conversations. Anyone can still ask about one of the studio's works, and conversations already open carry on."
      />
    </section>
  );
}
