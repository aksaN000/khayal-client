"use client";

import { Expand, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { askRubai, setRubaiAttached, useRubaiSeeing } from "@/lib/rubai";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useDockOpen } from "@/components/messages/ChatDock";
import { setStoredFlag, useStoredFlag } from "@/lib/stored-flag";
import { cn } from "@/lib/utils";
import RubaiChat from "./RubaiChat";

const TIP_KEY = "khayal-rubai-sees-tip";

const HIDDEN = [/^\/rubai/, /^\/messages/, /\/inbox$/, /^\/checkout/, /^\/receipt/, /^\/login/, /^\/register/, /\/listings\/create$/, /\/listings\/[^/]+\/edit$/];

export default function RubaiPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const docked = useDockOpen();
  const contextId = pathname.match(/^\/listings\/([a-f\d]{24})$/i)?.[1] ?? null;
  const { item, attached } = useRubaiSeeing();
  const seeing = item && item.id === contextId ? item : null;
  const askingAbout = seeing && attached ? contextId : null;
  const tipSeen = useStoredFlag(TIP_KEY, "seen");
  const dismissTip = () => setStoredFlag(TIP_KEY, true, "seen", "unseen");

  useEffect(() => {
    const onOpen = (event: Event) => {
      setOpen(true);
      setRubaiAttached(true);
      const question = (event as CustomEvent<string | null>).detail;
      if (question) askRubai(question, contextId);
    };
    window.addEventListener("rubai:open", onOpen);
    return () => window.removeEventListener("rubai:open", onOpen);
  }, [contextId]);

  // the tip is a passing hint: it leaves by itself so it never sits over the work's buttons
  const tipShown = Boolean(seeing) && !tipSeen && !open;
  useEffect(() => {
    if (!tipShown) return;
    const timer = setTimeout(dismissTip, 9000);
    // someone using the keyboard needs the buttons under it, so any key sends it away (Escape included)
    const onKey = () => dismissTip();
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }, [tipShown]);

  if (HIDDEN.some((pattern) => pattern.test(pathname))) return null;

  return (
    <Sheet
      modal={false}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) dismissTip();
        // opened on a work's page, Rubai starts with that work attached, as the tip promises
        if (next && seeing) setRubaiAttached(true);
      }}
    >
      {tipShown && (
        <div role="status" className="fixed right-5 bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+4.25rem+var(--tabbar,0px))] z-40 w-72 border bg-card p-4 text-sm shadow-lg max-sm:hidden motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 print:hidden">
          <button type="button" onClick={dismissTip} aria-label="Dismiss tip" className="absolute top-2 right-2 rounded p-1 text-muted-foreground hover:text-foreground">
            <X className="size-3.5" />
          </button>
          <p className="flex items-center gap-1.5 font-semibold">
            <Sparkles className="size-4 text-primary" aria-hidden /> Rubai can see this work
          </p>
          <p className="mt-1 pr-3 text-muted-foreground">Ask what it is, where it would sit well, or for others like it. Rubai knows which work you mean.</p>
        </div>
      )}
      <SheetTrigger
        aria-label="Ask Rubai"
        className={cn(
          "float-away fixed bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+var(--tabbar,0px))] right-5 z-40 flex size-12 items-center justify-center gap-2 rounded-full border bg-card text-foreground shadow-lg shadow-foreground/10 transition-transform hover:-translate-y-0.5 sm:h-12 sm:w-auto sm:px-5 print:hidden",
          docked && "lg:size-12 lg:px-0",
        )}
      >
        <Sparkles className="size-5 text-primary sm:size-4" aria-hidden />
        <span className={cn("hidden text-sm font-semibold sm:inline", docked && "lg:hidden")}>Ask Rubai</span>
      </SheetTrigger>
      <SheetContent side="right" showOverlay={false} onInteractOutside={(event) => event.preventDefault()} className="flex w-full flex-col gap-0 p-0 shadow-2xl data-[side=right]:w-full sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-display text-2xl">
            <Sparkles className="size-5 text-primary" aria-hidden /> Ask Rubai
          </SheetTitle>
          <SheetDescription>
            {seeing ? (attached ? "Asking about the work you are viewing. Take it off below to ask about anything else." : "Ask anything, or add the work you are viewing below to ask about it.") : "Your guide to Khayal and its art. Tell it the room, the light, the feeling and the budget, or ask how anything works."}
          </SheetDescription>
          <Link href="/rubai" onClick={() => setOpen(false)} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <Expand className="size-3.5" aria-hidden /> Open the full page
          </Link>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col p-4">
          <RubaiChat variant="panel" contextId={askingAbout} attachment={seeing ? { item: seeing, attached } : null} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
