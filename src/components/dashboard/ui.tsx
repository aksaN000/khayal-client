import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// On a phone a single action sits on the title row as a smaller button, with the description under both.
// stack: the action is a wider control (the date range tabs) and keeps its own row under the title.
export function PageTitle({ title, description, children, stack = false }: { title: string; description?: string; children?: React.ReactNode; stack?: boolean }) {
  if (stack || !children) {
    return (
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-[min(100%,22rem)] flex-1">
          <h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>
          {description && <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{description}</p>}
        </div>
        {children}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 sm:flex sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-6 sm:gap-y-4">
      <div className="contents sm:block sm:min-w-[min(100%,22rem)] sm:flex-1">
        <h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>
        {description && <p className="col-span-2 text-sm text-muted-foreground sm:mt-1.5 sm:text-base">{description}</p>}
      </div>
      <div className="col-start-2 row-start-1 flex items-center max-sm:[&_.bg-primary]:h-9 max-sm:[&_.bg-primary]:px-4 max-sm:[&_.bg-primary]:text-sm">{children}</div>
    </div>
  );
}

const TONES = {
  // the text is the brand colour pulled a little toward the page text, so it stays above 4.5:1 on its tint in every theme
  info: "bg-primary/12 text-[color-mix(in_oklch,var(--primary),var(--foreground)_25%)]",
  success: "bg-success/15 text-success",
  warning: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  danger: "bg-destructive/12 text-destructive",
  muted: "bg-soft text-muted-foreground",
} as const;

export type Tone = keyof typeof TONES;

export function StatusBadge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", TONES[tone])}>{children}</span>;
}

export function StatCard({ icon: Icon, label, value, hint, href }: { icon: LucideIcon; label: string; value: string; hint?: string; href?: string }) {
  const body = (
    // compact on a phone, where two sit side by side
    <div className={cn("h-full border bg-card p-4 sm:p-5", href && "transition-colors group-hover:border-primary/50")}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
        <Icon className="size-4.5 text-primary" aria-hidden />
      </div>
      <p className="mt-3 whitespace-nowrap font-display text-2xl leading-none sm:text-4xl">{value}</p>
      {hint && (
        <p className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {hint}
          {href && <ArrowUpRight className="size-3.5 shrink-0 opacity-0 transition group-hover:opacity-100" aria-hidden />}
        </p>
      )}
    </div>
  );
  if (!href) return body;
  return (
    <Link href={href} className="group block outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {body}
    </Link>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border bg-card", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
          {title && <h2 className="font-sans text-base font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center border border-dashed p-12 text-center">
      <Icon className="size-9 text-muted-foreground" aria-hidden />
      <p className="mt-4 font-display text-2xl">{title}</p>
      <p className="mt-1 max-w-md text-muted-foreground">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
