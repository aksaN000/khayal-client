"use client";

import { Check, CircleHelp, Sparkles, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export type DraftFacts = {
  title?: string;
  kind?: "original" | "print";
  editionSize?: number | null;
  medium?: string;
  widthCm?: number | null;
  heightCm?: number | null;
  year?: number | null;
  framed?: boolean;
  category?: string;
};

type Draft = { title: string | null; description: string; altText: string; questions: string[]; checks: string[] };

export default function DraftWithRubai({
  images,
  getFacts,
  onDraft,
}: {
  images: { url: string; thumb?: string }[];
  getFacts: () => DraftFacts;
  onDraft: (draft: Draft) => () => void;
}) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Draft | null>(null);

  const chosen = (picked.length ? picked.filter((url) => images.some((image) => image.url === url)) : images.slice(0, 1).map((image) => image.url)).slice(0, 3);

  const toggle = (url: string) => {
    const base = picked.length ? picked : chosen;
    if (base.includes(url)) setPicked(base.filter((item) => item !== url));
    else if (base.length < 3) setPicked([...base, url]);
    else toast.message("Rubai looks at up to 3 photos.");
  };

  const draft = async () => {
    if (chosen.length === 0) return;
    setBusy(true);
    try {
      const facts = Object.fromEntries(Object.entries(getFacts()).filter(([, value]) => value !== "" && value !== undefined && value !== null && !Number.isNaN(value)));
      const data = await sendJson<Draft>("/rubai/describe", "POST", { imageUrls: chosen, language, notes: notes.trim(), facts });
      setResult(data);
      const undo = onDraft(data);
      toast.success("Draft added. Read it and make it yours before you send the work.", { action: { label: "Undo", onClick: undo }, duration: 8000 });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={images.length === 0}
          className="flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-medium hover:bg-soft disabled:opacity-50"
          title={images.length ? undefined : "Add a photo of the work first"}
        >
          <Sparkles className="size-3.5 text-primary" aria-hidden /> Draft with Rubai
        </button>
        <span className="text-xs text-muted-foreground">{images.length ? "Tell Rubai about the work and it writes a starting point from your words." : "Add a photo first."}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-soft/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <Sparkles className="size-4 text-primary" aria-hidden /> Draft with Rubai
        </p>
        <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted-foreground hover:text-foreground">
          Close
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="rubai-notes" className="text-sm font-medium">
          Tell Rubai about it
        </label>
        <Textarea
          id="rubai-notes"
          rows={4}
          value={notes}
          onChange={(event) => setNotes(event.target.value.slice(0, 1500))}
          placeholder="What it shows, how and where you made it, what it means to you. A few honest lines are enough, in English or Bangla."
        />
        <p className="text-xs text-muted-foreground">
          Rubai also reads the title, medium, size, year and category you have filled in. It writes only what you tell it and what it can see, and never adds facts of its own.
        </p>
      </div>

      {images.length > 1 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Photos Rubai looks at</p>
          <div className="flex flex-wrap gap-2">
            {images.map((image, index) => {
              const on = chosen.includes(image.url);
              return (
                <button
                  key={image.url}
                  type="button"
                  onClick={() => toggle(image.url)}
                  aria-pressed={on}
                  aria-label={`Photo ${index + 1}`}
                  className={cn("relative size-16 overflow-hidden rounded-lg border-2 bg-mat", on ? "border-primary" : "border-transparent opacity-60 hover:opacity-100")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.thumb ?? image.url} alt="" className="size-full object-cover" />
                  {on && (
                    <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" aria-hidden />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">Up to 3. The first one you pick should show the whole work.</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={draft}
          disabled={busy || chosen.length === 0}
          className="flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Sparkles className={cn("size-4", busy && "animate-pulse")} aria-hidden />
          {busy ? "Rubai is writing..." : result ? "Draft again" : "Write the draft"}
        </button>
        <div className="flex rounded-full border bg-background p-0.5" role="radiogroup" aria-label="Draft language">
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
      </div>

      {result && result.questions.length > 0 && (
        <div className="rounded-xl border bg-card p-3 text-sm">
          <p className="flex items-center gap-1.5 font-semibold">
            <CircleHelp className="size-4 text-primary" aria-hidden /> Rubai would like to know
          </p>
          <ul className="mt-1.5 list-disc pl-5 text-muted-foreground">
            {result.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">Add your answers to the notes above and draft again for a richer description.</p>
        </div>
      )}
      {result && result.checks.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
          <p className="flex items-center gap-1.5 font-semibold">
            <TriangleAlert className="size-4 text-amber-600" aria-hidden /> Check before saving
          </p>
          <ul className="mt-1.5 list-disc pl-5 text-muted-foreground">
            {result.checks.map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
