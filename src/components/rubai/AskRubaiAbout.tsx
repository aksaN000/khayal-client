"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { openRubai } from "@/lib/rubai";

export default function AskRubaiAbout() {
  return (
    <section className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y py-5" aria-label="Ask Rubai about this work">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
        <Sparkles className="size-5" aria-hidden />
      </span>
      {/* on a narrow screen the button moves under the words instead of squeezing the title onto two lines */}
      <div className="min-w-48 flex-1">
        <p className="font-display text-xl leading-tight">Curious about this work?</p>
        <p className="mt-0.5 text-sm text-muted-foreground">Rubai can tell you its story, and how it might sit in your room.</p>
      </div>
      <Button variant="outline" className="shrink-0 max-sm:ml-15" onClick={() => openRubai()}>
        Ask Rubai
      </Button>
    </section>
  );
}
