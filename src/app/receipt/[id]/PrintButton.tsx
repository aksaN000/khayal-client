"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground print:hidden">
      <Printer className="size-4" aria-hidden /> Print or save as PDF
    </button>
  );
}
