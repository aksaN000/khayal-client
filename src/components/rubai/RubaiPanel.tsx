"use client";

import { Expand, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import RubaiChat from "./RubaiChat";

export default function RubaiPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const contextId = pathname.match(/^\/listings\/([a-f\d]{24})$/i)?.[1] ?? null;
  const triggerClass = "hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-soft px-3 text-sm transition-colors hover:bg-border md:flex 2xl:px-3.5";

  if (pathname === "/rubai") {
    return (
      <Link href="/rubai" aria-label="Ask Rubai" className={triggerClass}>
        <Sparkles className="size-4" aria-hidden />
        <span className="xl:hidden 2xl:inline">Ask Rubai</span>
      </Link>
    );
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label="Ask Rubai" className={triggerClass}>
        <Sparkles className="size-4" aria-hidden />
        <span className="xl:hidden 2xl:inline">Ask Rubai</span>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-display text-2xl">
            <Sparkles className="size-5 text-primary" aria-hidden /> Ask Rubai
          </SheetTitle>
          <SheetDescription>
            {contextId ? "Rubai can see the work you are looking at. Ask about it, or for others like it." : "Your art guide. Tell it the room, the light, the feeling and the budget."}
          </SheetDescription>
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
