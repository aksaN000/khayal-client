"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export default function DraftWithRubai({
  imageUrl,
  title,
  medium,
  onDraft,
}: {
  imageUrl: string | null;
  title: string;
  medium: string;
  onDraft: (draft: { description: string; altText: string }) => () => void;
}) {
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [busy, setBusy] = useState(false);

  const draft = async () => {
    if (!imageUrl) return;
    setBusy(true);
    try {
      const result = await sendJson<{ description: string; altText: string }>("/rubai/describe", "POST", {
        imageUrl,
        language,
        ...(title.trim() ? { title: title.trim() } : {}),
        ...(medium.trim() ? { medium: medium.trim() } : {}),
      });
      const undo = onDraft(result);
      toast.success("Rubai drafted a description and alt text. Please read and edit them in your own words.", {
        action: { label: "Undo", onClick: undo },
        duration: 8000,
      });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <button
        type="button"
        onClick={draft}
        disabled={!imageUrl || busy}
        className="flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-medium hover:bg-soft disabled:opacity-50"
        title={imageUrl ? undefined : "Add a photo of the work first"}
      >
        <Sparkles className={cn("size-3.5 text-primary", busy && "animate-pulse")} aria-hidden />
        {busy ? "Rubai is looking at your photo..." : "Draft with Rubai"}
      </button>
      <div className="flex rounded-full border p-0.5" role="radiogroup" aria-label="Draft language">
        {(
          [
            ["en", "English"],
            ["bn", "বাংলা"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={language === value}
            onClick={() => setLanguage(value)}
            className={cn("rounded-full px-3 py-1 text-xs", language === value ? "bg-foreground text-background" : "text-muted-foreground")}
          >
            {label}
          </button>
        ))}
      </div>
      <span className="text-xs text-muted-foreground">{imageUrl ? "Rubai reads your first photo and writes a starting point." : "Add a photo first."}</span>
    </div>
  );
}
