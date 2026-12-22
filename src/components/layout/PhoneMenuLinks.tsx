"use client";

import { ChevronDown, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { dashboardPath, type Role, type SessionUser } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import InstallApp from "./InstallApp";
import ThemePicker from "./ThemePicker";

const ART = [
  { href: "/listings", label: "All art" },
  { href: "/categories", label: "Categories" },
  { href: "/colours", label: "Colour field" },
];

const MAIN = [
  { href: "/feed", label: "Feed" },
  { href: "/artists", label: "Artists" },
  { href: "/shows", label: "Shows" },
];

// The phone menu, grouped like the desktop header: you first, then four places (Art opens to its three ways in),
// then Rubai, the theme and the small pages, held at the foot of the panel so the space sits between the two groups.
// "with-tabbar-hidden" items are already in the phone's bottom bar, so they only show when that bar does not.
export default function PhoneMenuLinks({ user, onNavigate }: { user?: SessionUser; onNavigate: () => void }) {
  const pathname = usePathname();
  const inArt = ART.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  const [artOpen, setArtOpen] = useState(inArt);
  const place = (href: string) => cn("rounded-lg px-3 py-2.5 font-display text-xl", pathname === href || pathname.startsWith(`${href}/`) ? "bg-soft" : "hover:bg-soft");

  return (
    <div className="flex flex-1 flex-col gap-1">
      {user && (
        <Link href={dashboardPath((user.role ?? "user") as Role)} onClick={onNavigate} className="with-tabbar-hidden mb-2 flex items-center gap-3 rounded-lg border bg-card p-3 hover:border-primary/50">
          <Avatar className="size-10 border">
            {user.image && <AvatarImage src={user.image} alt="" />}
            <AvatarFallback className="bg-soft text-sm font-semibold">{initials(user.name)}</AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block truncate font-semibold">{user.name}</span>
            <span className="block text-xs text-muted-foreground">Your dashboard</span>
          </span>
        </Link>
      )}

      <Link href="/feed" onClick={onNavigate} className={cn("with-tabbar-hidden", place("/feed"))}>
        Feed
      </Link>
      <button
        type="button"
        onClick={() => setArtOpen((open) => !open)}
        aria-expanded={artOpen}
        className={cn("flex items-center justify-between rounded-lg px-3 py-2.5 text-left font-display text-xl", inArt ? "bg-soft" : "hover:bg-soft")}
      >
        Art
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", artOpen && "rotate-180")} aria-hidden />
      </button>
      {artOpen && (
        <div className="flex flex-col pl-4">
          {ART.map((item) => (
            <Link key={item.href} href={item.href} onClick={onNavigate} className={cn("rounded-lg px-3 py-2 text-[15px]", pathname === item.href ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {item.label}
            </Link>
          ))}
        </div>
      )}
      {MAIN.slice(1).map((item) => (
        <Link key={item.href} href={item.href} onClick={onNavigate} className={place(item.href)}>
          {item.label}
        </Link>
      ))}

      <div className="min-h-6 flex-1" aria-hidden />
      <div className="flex flex-col gap-1 border-t pt-3 text-[15px]">
        <Link href="/rubai" onClick={onNavigate} className="flex items-center gap-2 rounded-lg px-3 py-2.5 font-semibold text-primary hover:bg-soft">
          <Sparkles className="size-4" aria-hidden /> Ask Rubai
        </Link>
        <ThemePicker inline />
        <InstallApp />
        <p className="flex flex-wrap gap-x-4 gap-y-1 px-3 pt-2 text-sm text-muted-foreground">
          <Link href="/about" onClick={onNavigate} className="py-1 hover:text-foreground">
            About
          </Link>
          <Link href="/contact" onClick={onNavigate} className="py-1 hover:text-foreground">
            Contact
          </Link>
          <Link href="/privacy" onClick={onNavigate} className="py-1 hover:text-foreground">
            Privacy
          </Link>
        </p>
      </div>
    </div>
  );
}
