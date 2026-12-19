"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { cn, initials } from "@/lib/utils";

export function MenuSection({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      {title && <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>}
      {children}
    </div>
  );
}

type ItemBody = { icon?: LucideIcon; lead?: React.ReactNode; title: string; text?: string; badge?: number; display?: boolean };

function Body({ icon: Icon, lead, title, text, badge, display }: ItemBody) {
  return (
    <>
      {lead ?? (Icon && <Icon className="mt-0.5 size-4 shrink-0 self-start text-primary" aria-hidden />)}
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate", display ? "font-display text-lg leading-tight" : "text-sm")}>{title}</span>
        {text && <span className="block truncate text-xs text-muted-foreground">{text}</span>}
      </span>
      {badge ? <span className="ml-auto shrink-0 rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-5 text-primary-foreground">{badge > 99 ? "99+" : badge}</span> : null}
    </>
  );
}

const itemClass = "flex items-center gap-2.5 rounded-lg px-2 py-2";

export function MenuLink({ href, className, ...body }: ItemBody & { href: string; className?: string }) {
  return (
    <DropdownMenuItem asChild className={cn(itemClass, className)}>
      <Link href={href}>
        <Body {...body} />
      </Link>
    </DropdownMenuItem>
  );
}

export function MenuAction({ onSelect, className, ...body }: ItemBody & { onSelect: () => void; className?: string }) {
  return (
    <DropdownMenuItem onSelect={onSelect} className={cn(itemClass, className)}>
      <Body {...body} />
    </DropdownMenuItem>
  );
}

export function MenuFace({ name, image, size = 32 }: { name: string; image: string | null; size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft text-xs font-semibold" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image ? <img src={image} alt="" className="size-full object-cover" /> : initials(name)}
    </span>
  );
}
