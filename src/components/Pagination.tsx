import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function pagesToShow(page: number, pages: number) {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  return [...set].sort((a, b) => a - b);
}

export default function Pagination({
  page,
  pages,
  hrefFor,
  onChange,
}: {
  page: number;
  pages: number;
  hrefFor?: (page: number) => string;
  onChange?: (page: number) => void;
}) {
  if (pages <= 1) return null;
  const list = pagesToShow(page, pages);

  const item = (target: number, label: React.ReactNode, aria: string, disabled = false, current = false) => {
    const className = cn("min-w-9", current && "pointer-events-none");
    if (disabled) {
      return (
        <Button key={aria} variant="outline" size="sm" disabled className={className} aria-label={aria}>
          {label}
        </Button>
      );
    }
    if (hrefFor) {
      return (
        <Button key={aria} asChild variant={current ? "default" : "outline"} size="sm" className={className}>
          <Link href={hrefFor(target)} scroll={false} aria-label={aria} aria-current={current ? "page" : undefined}>
            {label}
          </Link>
        </Button>
      );
    }
    return (
      <Button key={aria} variant={current ? "default" : "outline"} size="sm" className={className} aria-label={aria} onClick={() => onChange?.(target)}>
        {label}
      </Button>
    );
  };

  return (
    <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
      {item(page - 1, <ChevronLeft className="size-4" />, "Previous page", page <= 1)}
      {list.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - list[i - 1] > 1 && <span className="px-1 text-muted-foreground">…</span>}
          {item(p, p, `Page ${p}`, false, p === page)}
        </span>
      ))}
      {item(page + 1, <ChevronRight className="size-4" />, "Next page", page >= pages)}
    </nav>
  );
}
