"use client";

import { AppWindowMac, Download, Share, SquarePlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { promptInstall, useInstallState } from "@/lib/pwa";

// "Install the app": a row at the foot of the phone menu, and a small button in the footer on wider screens.
// Chrome and Edge (Android and desktop) open their own install dialog; iPhone and Safari on a Mac have none, so they
// get the steps. Hidden only where Khayal is already open as the installed app, or the browser cannot install it.
export default function InstallApp({ variant = "row" }: { variant?: "row" | "footer" }) {
  const state = useInstallState();
  const [steps, setSteps] = useState(false);
  if (state === "installed" || state === "none") return null;

  const open = () => (state === "prompt" ? promptInstall() : setSteps(true));
  const list = (
    <ol className="flex flex-col gap-3 text-[15px]">
      {(state === "mac"
        ? [
            [AppWindowMac, <>In Safari&apos;s menu bar, choose <b>File</b>.</>],
            [SquarePlus, <>Choose <b>Add to Dock</b>, then <b>Add</b>.</>],
          ]
        : [
            [Share, <>Tap <b>Share</b> in your browser&apos;s toolbar.</>],
            [SquarePlus, <>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</>],
          ]
      ).map(([Icon, text], index) => {
        const StepIcon = Icon as typeof Share;
        return (
          <li key={index} className="flex items-center gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft">
              <StepIcon className="size-5 text-primary" aria-hidden />
            </span>
            <span>{text as React.ReactNode}</span>
          </li>
        );
      })}
    </ol>
  );
  const title = state === "mac" ? "Add Khayal to your Dock" : "Add Khayal to your home screen";

  if (variant === "footer") {
    return (
      <>
        <button type="button" onClick={open} className="flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-medium text-foreground hover:bg-soft">
          <Download className="size-3.5 text-primary" aria-hidden /> Install the app
        </button>
        <Dialog open={steps} onOpenChange={setSteps}>
          <DialogContent className="gap-5 sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>It opens in its own window, like any other app.</DialogDescription>
            </DialogHeader>
            {list}
            <DialogClose asChild>
              <Button>Got it</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      <button type="button" onClick={open} className="flex h-11 items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-soft">
        <Download className="size-4 shrink-0 text-primary" aria-hidden /> Install the app
      </button>
      <Sheet open={steps} onOpenChange={setSteps}>
        <SheetContent side="bottom" className="gap-5 rounded-t-3xl px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6">
          <SheetHeader className="p-0 pr-10">
            <SheetTitle className="font-display text-2xl font-normal">{title}</SheetTitle>
            <SheetDescription className="sr-only">Two steps in your browser&apos;s menu.</SheetDescription>
          </SheetHeader>
          {list}
          <SheetClose asChild>
            <Button size="lg">Got it</Button>
          </SheetClose>
        </SheetContent>
      </Sheet>
    </>
  );
}
