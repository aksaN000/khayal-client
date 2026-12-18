import { ChevronRight, MousePointerClick } from "lucide-react";
import { TableCell, TableHead } from "@/components/ui/table";

const INTERACTIVE = "a, button, input, textarea, select, label, [role=combobox], [role=checkbox], [role=switch]";

export const CLICKABLE_ROW = "group/row cursor-pointer";

export function openOnRowClick(open: () => void) {
  return (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (!e.currentTarget.contains(target) || target.closest(INTERACTIVE)) return;
    open();
  };
}

export function ChevronHead() {
  return (
    <TableHead className="w-8">
      <span className="sr-only">Open</span>
    </TableHead>
  );
}

export function RowChevron() {
  return (
    <TableCell className="w-8 pl-0 pr-3">
      <ChevronRight className="size-4 text-muted-foreground transition group-hover/row:translate-x-0.5 group-hover/row:text-foreground" />
    </TableCell>
  );
}

export function ClickHint({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <MousePointerClick className="size-4 shrink-0 text-primary" />
      {children}
    </p>
  );
}
