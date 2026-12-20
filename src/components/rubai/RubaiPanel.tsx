"use client";

import { Expand, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { askRubai, useRubaiItem } from "@/lib/rubai";
import Image from "next/image";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useDockOpen } from "@/components/messages/ChatDock";
import { setStoredFlag, useStoredFlag } from "@/lib/stored-flag";
import { cn } from "@/lib/utils";
import RubaiChat from "./RubaiChat";

const TIP_KEY = "khayal-rubai-sees-tip";

const HIDDEN = [/^\/rubai/, /^\/messages/, /^\/checkout/, /^\/receipt/, /^\/login/, /^\/register/, /\/listings\/create$/, /\/listings\/[^/]+\/edit$/];

export default function RubaiPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const docked = useDockOpen();
  const contextId = pathname.match(/^\/listings\/([a-f\d]{24})$/i)?.[1] ?? null;
  const item = useRubaiItem();
  const seeing = item && item.id === contextId ? item : null;
  const tipSeen = useStoredFlag(TIP_KEY, "seen");
  const dismissTip = () => setStoredFlag(TIP_KEY, true, "seen", "unseen");

  useEffect(() => {
    const onOpen = (event: Event) => {
      setOpen(true);
      const question = (event as CustomEvent<string | null>).detail;
      if (question) askRubai(question, contextId);
    };
    window.addEventListener("rubai:open", onOpen);
    return () => window.removeEventListener("rubai:open", onOpen);
  }, [contextId]);

  if (HIDDEN.some((pattern) => pattern.test(pathname))) return null;

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) dismissTip();
      }}
    >
      {seeing && !tipSeen && !open && (
        <div role="status" className="fixed right-5 bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+4.25rem)] z-40 w-72 border bg-card p-4 text-sm shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 print:hidden">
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
        aria-label={seeing ? `Ask Rubai about ${seeing.title}` : "Ask Rubai"}
        className={cn(
          "fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 flex size-14 items-center justify-center gap-2 rounded-full border bg-card text-foreground shadow-lg shadow-foreground/10 transition-transform hover:-translate-y-0.5 sm:h-12 sm:w-auto sm:px-5 print:hidden",
          docked && "lg:size-12 lg:px-0",
        )}
      >
        {seeing?.image ? (
          <span className="relative size-9 shrink-0 sm:size-7">
            <span className="absolute inset-0 overflow-hidden rounded-full border bg-muted">
              <Image src={seeing.image} alt="" fill sizes="36px" className="object-cover" />
            </span>
            <Sparkles className="absolute -right-1 -bottom-1 size-4 rounded-full bg-card p-0.5 text-primary" aria-hidden />
          </span>
        ) : (
          <Sparkles className="size-5 text-primary sm:size-4" aria-hidden />
        )}
        <span className={cn("hidden text-sm font-semibold sm:inline", docked && "lg:hidden")}>{seeing ? "Ask about this work" : "Ask Rubai"}</span>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-display text-2xl">
            <Sparkles className="size-5 text-primary" aria-hidden /> Ask Rubai
          </SheetTitle>
          <SheetDescription>
            {contextId ? "Rubai can see the work you are looking at. Ask about it, or for others like it." : "Your guide to Khayal and its art. Tell it the room, the light, the feeling and the budget, or ask how anything works."}
          </SheetDescription>
          {seeing && (
            <div className="flex items-center gap-3 border bg-background p-2">
              {seeing.image && (
                <span className="relative size-10 shrink-0 overflow-hidden bg-muted">
                  <Image src={seeing.image} alt="" fill sizes="40px" className="object-cover" />
                </span>
              )}
              <span className="min-w-0 text-sm">
                <span className="block text-xs text-muted-foreground">Looking at</span>
                <span className="block truncate font-medium">{seeing.title}</span>
              </span>
            </div>
          )}
          <Link href="/rubai" onClick={() => setOpen(false)} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <Expand className="size-3.5" aria-hidden /> Open the full page
          </Link>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col p-4">
          <RubaiChat variant="panel" contextId={contextId} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
