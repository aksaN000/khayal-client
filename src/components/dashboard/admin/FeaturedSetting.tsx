"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { SiteState } from "@/lib/site";
import { siteChanged } from "@/lib/site-actions";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

type FeaturedFor = NonNullable<SiteState["featuredFor"]>;

const CHOICES: { value: FeaturedFor; label: string; hint: string }[] = [
  { value: "always", label: "Until removed", hint: "A featured work stays on the home page until the team takes it off." },
  { value: "week", label: "For one week", hint: "A featured work leaves the home page seven days after it was featured; feature it again for another week." },
];

// Khayal's choice of how long the featured star lasts; the home page wording follows it.
export default function FeaturedSetting({ value, onChange }: { value: FeaturedFor; onChange: (value: FeaturedFor) => void }) {
  const [busy, setBusy] = useState(false);
  const choose = async (next: FeaturedFor) => {
    if (next === value || busy) return;
    setBusy(true);
    try {
      const result = await sendJson<{ featuredFor: FeaturedFor }>("/site/featured", "PATCH", { featuredFor: next });
      onChange(result.featuredFor);
      await siteChanged();
      toast.success(next === "week" ? "Featured works now stay for one week" : "Featured works now stay until removed");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 border bg-card p-5">
      <div className="flex min-w-0 items-start gap-3">
        <Star className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0">
          <h2 className="font-sans text-base font-semibold">How long works stay featured</h2>
          <p className="text-sm text-muted-foreground">{CHOICES.find((choice) => choice.value === value)?.hint}</p>
        </div>
      </div>
      <div className="flex rounded-full border p-0.5 text-sm" role="radiogroup" aria-label="How long works stay featured">
        {CHOICES.map((choice) => (
          <button
            key={choice.value}
            type="button"
            role="radio"
            aria-checked={value === choice.value}
            disabled={busy}
            onClick={() => choose(choice.value)}
            className={cn("rounded-full px-4 py-1.5", value === choice.value ? "bg-foreground text-background" : "hover:bg-soft")}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </section>
  );
}
