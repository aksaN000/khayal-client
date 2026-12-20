"use client";

import { Sparkles } from "lucide-react";
import { openRubai } from "@/lib/rubai";

const QUESTIONS = ["Tell me about this work", "Will it suit my room?", "Show me works like this"];

export default function AskRubaiAbout() {
  return (
    <section className="mt-6 border bg-card p-4" aria-label="Ask Rubai about this work">
      <button type="button" onClick={() => openRubai()} className="flex items-center gap-2 text-left font-semibold hover:text-primary">
        <Sparkles className="size-4 text-primary" aria-hidden /> Ask Rubai about this work
      </button>
      <p className="mt-1 text-sm text-muted-foreground">Rubai can see this work. Ask what it is, where it would sit well, or what else feels like it.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {QUESTIONS.map((question) => (
          <button key={question} type="button" onClick={() => openRubai(question)} className="rounded-full border px-3 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary">
            {question}
          </button>
        ))}
      </div>
    </section>
  );
}
