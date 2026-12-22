"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Download, MousePointerClick } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function SortHeader({
  label,
  active,
  direction,
  onSort,
  className,
}: {
  label: string;
  active: boolean;
  direction?: "asc" | "desc";
  onSort: () => void;
  className?: string;
}) {
  const Icon = !active ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <th className={cn("px-4 py-3 font-medium", className)} aria-sort={active ? (direction === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={onSort} className={cn("inline-flex items-center gap-1.5 hover:text-foreground", active && "text-foreground")}>
        {label}
        <Icon className="size-3.5" aria-hidden />
      </button>
    </th>
  );
}

export function TableToolbar({ page, limit, total, noun, onExport, children, hint = true }: { page: number; limit: number; total: number; noun: string; onExport?: () => void; children?: React.ReactNode; hint?: boolean }) {
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <p aria-live="polite">
        Showing <span className="font-medium text-foreground">{from}</span> to <span className="font-medium text-foreground">{to}</span> of{" "}
        <span className="font-medium text-foreground">{total.toLocaleString("en-IN")}</span> {total === 1 ? (noun === "people" ? "person" : noun.replace(/s$/, "")) : noun}
      </p>
      <div className="flex items-center gap-4">
        {hint && (
          <span className="hidden items-center gap-1.5 lg:flex">
            <MousePointerClick className="size-4 text-primary" aria-hidden /> Click a row for details
          </span>
        )}
        {children}
        {onExport && (
          <button type="button" onClick={onExport} className="inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-foreground hover:bg-soft">
            <Download className="size-3.5" aria-hidden /> Export CSV
          </button>
        )}
      </div>
    </div>
  );
}

// menu items render in a portal but their clicks still bubble to the row through React, so they count as controls too
const INTERACTIVE = "a, button, input, select, textarea, label, [role=switch], [role=checkbox], [role=menu], [role=menuitem]";

export function rowProps(open: () => void) {
  return {
    tabIndex: 0,
    className: "cursor-pointer transition-colors hover:bg-soft/60 focus-visible:bg-soft focus-visible:outline-none",
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      if ((event.target as HTMLElement).closest(INTERACTIVE)) return;
      open();
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Enter" && !(event.target as HTMLElement).closest(INTERACTIVE)) open();
    },
  };
}

export function DetailSheet({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: React.ReactNode }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {/* full width on a phone (the sheet's own default is three quarters, which leaves a blurred strip beside it) */}
      <SheetContent side="right" className="w-full overflow-y-auto data-[side=right]:w-full sm:max-w-lg">
        <SheetHeader className="border-b">
          <SheetTitle className="line-clamp-2 pr-8 font-display text-2xl font-normal leading-tight break-words">{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <div className="flex min-w-0 flex-col gap-6 break-words px-4 pb-8">{children}</div>
      </SheetContent>
    </Sheet>
  );
}

export function DetailList({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y border-y text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-6 py-2.5">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function downloadCsv(filename: string, header: string[], rows: (string | number | null | undefined)[][]) {
  const escape = (value: string | number | null | undefined) => {
    const text = value === null || value === undefined ? "" : String(value);
    // CSV quoting needs plain straight quotes
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = [header, ...rows].map((row) => row.map(escape).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
