"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import NotificationBell from "@/components/layout/NotificationBell";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut, useSession } from "@/lib/auth-client";
import { type SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils";
import { clearClientSession } from "@/lib/client-session";
import Logo from "./Logo";
import MessagesLink from "./MessagesLink";
import { startLive, stopLive } from "@/lib/realtime";
import ChatDock from "@/components/messages/ChatDock";
import { currentIdentity, setIdentity } from "@/lib/identity";
import { useMyStudios } from "@/lib/studio";
import { studioIdFrom } from "@/lib/workspace";
import AccountMenu from "./AccountMenu";
import ArtMenu from "./ArtMenu";
import SearchDialog from "./SearchDialog";
import ThemePicker from "./ThemePicker";
import PhoneMenuLinks from "./PhoneMenuLinks";
import TabBar from "./TabBar";

const LINKS = [
  { href: "/feed", label: "Feed" },
  { href: "/artists", label: "Artists" },
  { href: "/shows", label: "Shows" },
];

const MENU_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse all art" },
  { href: "/categories", label: "Categories" },
  { href: "/colours", label: "Colour field" },
  ...LINKS,
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ vertical = false, onNavigate }: { vertical?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (vertical ? MENU_LINKS : LINKS).map(({ href, label }) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "whitespace-nowrap transition-colors",
          vertical ? "rounded-lg px-3 py-2.5 text-base" : "border-b pb-0.5 text-[15px]",
          active ? cn("text-foreground", vertical ? "bg-soft" : "border-foreground") : cn("text-muted-foreground hover:text-foreground", !vertical && "border-transparent"),
        )}
      >
        {label}
      </Link>
    );
  });
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key !== "/" || event.metaKey || event.ctrlKey || target?.closest("input, textarea, [contenteditable=true]")) return;
      event.preventDefault();
      setSearchOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const user = session?.user as SessionUser | undefined;
  const userId = user?.id ?? null;
  useEffect(() => {
    if (userId) startLive(userId);
    else stopLive();
  }, [userId]);
  // Opening a studio's dashboard means working as that studio; your own dashboard means yourself.
  // The switch is never silent: a toast says who you now act as and offers a way back.
  const studios = useMyStudios(Boolean(userId));
  const router = useRouter();
  useEffect(() => {
    if (!userId) return;
    // "Switch back" returns to the page you came from as well, so the page and the identity always agree
    const switchBack = (to: string | null) => () => {
      setIdentity(to);
      router.back();
    };
    const studio = studioIdFrom(pathname);
    if (studio && studios === null) return;
    const before = currentIdentity();
    const mine = studio ? studios?.find((s) => s._id === studio) : undefined;
    if (studio && mine && before !== studio) {
      setIdentity(studio);
      toast(`You are now working as ${mine.name}`, {
        description: "Messages, posts and replies you send go out as the studio.",
        action: { label: "Switch back", onClick: switchBack(before ?? null) },
      });
    } else if (!studio && before && /^\/dashboard\/(user|seller|studios)(\/|$)/.test(pathname)) {
      setIdentity(null);
      toast("You are working as yourself again", {
        description: "Messages, posts and replies you send go out under your own name.",
        action: { label: "Switch back", onClick: switchBack(before) },
      });
    }
  }, [pathname, userId, studios, router]);

  // A full page load after signing out drops every cached page, list and store, so nothing private stays on screen.
  const logout = async () => {
    await signOut().catch(() => null);
    clearClientSession();
    window.location.replace("/?welcome=bye");
  };

  return (
    <>
      {user && user.role !== "admin" && <ChatDock />}
      {user && (
        <Suspense>
          <TabBar user={user} onLogout={logout} />
        </Suspense>
      )}
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur print:hidden">
        <div className="mx-auto flex h-16 bar-width items-center sm:h-20 justify-between gap-6 px-5 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <Logo className="justify-self-start" />

          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            <ArtMenu />
            <NavLinks />
          </nav>

          {/* on a phone the icons sit together at the right edge, so search does not float in the middle of the bar */}
          <div className="flex items-center gap-0.5 justify-self-end sm:gap-2.5">
            <ThemePicker className="hidden sm:flex" />
            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Search (press /)" onClick={() => setSearchOpen(true)}>
              <Search className="size-5" />
            </Button>
            <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

            {isPending ? (
              <Skeleton className="size-10 rounded-full" />
            ) : user ? (
              <>
                {user.role !== "admin" && <MessagesLink />}
                {/* on a phone the bell and the account live in the bottom bar */}
                <span className="hidden md:flex">
                  <NotificationBell />
                </span>
                <span className="hidden md:flex">
                  <AccountMenu user={user} onLogout={logout} />
                </span>
              </>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Button asChild variant="ghost" className="rounded-full">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild className="rounded-full px-5">
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full lg:hidden" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 overflow-y-auto">
                <SheetHeader>
                  <SheetTitle asChild>
                    <div>
                      <Logo />
                    </div>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setSearchOpen(true);
                    }}
                    className="mb-3 flex h-10 w-full items-center justify-start gap-2 rounded-full border bg-card px-4 text-left text-sm text-muted-foreground"
                  >
                    <Search className="size-4 shrink-0" aria-hidden /> <span className="truncate">Search art, artists and shows</span>
                  </button>
                  <PhoneMenuLinks user={user} onNavigate={() => setMenuOpen(false)} />
                  {!user && (
                    <div className="mt-4 grid gap-2 border-t pt-4">
                      <Button asChild variant="outline" className="rounded-full">
                        <Link href="/login" onClick={() => setMenuOpen(false)}>
                          Log in
                        </Link>
                      </Button>
                      <Button asChild className="rounded-full">
                        <Link href="/register" onClick={() => setMenuOpen(false)}>
                          Register
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
