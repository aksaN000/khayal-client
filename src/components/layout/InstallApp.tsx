"use client";

import { Download, Share, SquarePlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { promptInstall, useInstallState } from "@/lib/pwa";

// "Install the app" at the foot of the phone menu. Android opens Chrome's own install dialog; iPhone, which has
// none, gets the two Share steps. Hidden once Khayal runs as an installed app, and where installing is not offered.
export default function InstallApp() {
  const state = useInstallState();
  const [steps, setSteps] = useState(false);
  if (state === "installed" || state === "none") return null;

  return (
    <>
      <button
        type="button"
        onClick={() => (state === "prompt" ? promptInstall() : setSteps(true))}
        className="flex items-center gap-3 rounded-lg bg-soft px-3 py-2.5 text-left hover:bg-soft/70"
      >
        <Download className="size-4 shrink-0 text-primary" aria-hidden />
        <span className="flex flex-col">
          <span className="font-semibold">Install the app</span>
          <span className="text-[13px] text-muted-foreground">Opens full screen from your home screen</span>
        </span>
      </button>
      <Sheet open={steps} onOpenChange={setSteps}>
        <SheetContent side="bottom" className="gap-5 rounded-t-3xl px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6">
          <SheetHeader className="p-0 pr-10">
            <SheetTitle className="font-display text-2xl font-normal">Add Khayal to your home screen</SheetTitle>
            <SheetDescription className="sr-only">Two steps in your browser&apos;s Share menu.</SheetDescription>
          </SheetHeader>
          <ol className="flex flex-col gap-3 text-[15px]">
            <li className="flex items-center gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft">
                <Share className="size-5 text-primary" aria-hidden />
              </span>
              <span>
                Tap <b>Share</b> in your browser&apos;s toolbar.
              </span>
            </li>
            <li className="flex items-center gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft">
                <SquarePlus className="size-5 text-primary" aria-hidden />
              </span>
              <span>
                Choose <b>Add to Home Screen</b>, then <b>Add</b>.
              </span>
            </li>
          </ol>
          <SheetClose asChild>
            <Button size="lg">Got it</Button>
          </SheetClose>
        </SheetContent>
      </Sheet>
    </>
  );
}
