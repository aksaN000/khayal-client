"use client";

import { ChevronDown, Info, LayoutDashboard, LogOut, Mail, Menu, MessageCircle, Package, Palette, Search, Settings, Sparkles, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import NotificationBell from "@/components/layout/NotificationBell";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut, useSession } from "@/lib/auth-client";
import { dashboardPath, type SessionUser } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import { clearClientSession } from "@/lib/client-session";
import Logo from "./Logo";
import MessagesLink from "./MessagesLink";
import { useUnreadMessages } from "@/lib/messages";
import { startLive, stopLive } from "@/lib/realtime";
import { useMyStudios } from "@/lib/studio";
import ThemePicker from "./ThemePicker";

const ART_LINKS = [
  { href: "/listings", label: "Browse all art" },
  { href: "/categories", label: "Categories" },
  { href: "/listings?sort=newest", label: "New this week" },
];

const LINKS = [
  { href: "/feed", label: "Feed" },
  { href: "/artists", label: "Artists" },
  { href: "/shows", label: "Shows" },
];

const MENU_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse all art" },
  { href: "/categories", label: "Categories" },
  ...LINKS,
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function ArtMenu() {
  const pathname = usePathname();
  const active = isActive(pathname, "/listings") || isActive(pathname, "/categories");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn("flex items-center gap-1 whitespace-nowrap border-b pb-0.5 text-[15px] outline-none transition-colors", active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
      >
        Art <ChevronDown className="size-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        {ART_LINKS.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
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
          active
            ? cn("text-foreground", vertical ? "bg-soft" : "border-foreground")
            : cn("text-muted-foreground hover:text-foreground", !vertical && "border-transparent"),
        )}
      >
        {label}
      </Link>
    );
  });
}

function SearchBox({ className, onSearch }: { className?: string; onSearch?: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const q = query.trim();
        router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
        onSearch?.();
      }}
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search art"
        aria-label="Search art"
        className="h-10 w-full rounded-full border bg-card pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
    </form>
  );
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user as SessionUser | undefined;
  const unreadMessages = useUnreadMessages();
  const studios = useMyStudios(Boolean(user) && user?.role !== "admin");
  const userId = user?.id ?? null;
  useEffect(() => {
    if (userId) startLive(userId);
    else stopLive();
  }, [userId]);

  const logout = async () => {
    await signOut();
    clearClientSession();
    toast.success("You have logged out. Come back soon.");
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          <ArtMenu />
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2.5">
          <SearchBox className="hidden w-44 2xl:block" />
          <Button asChild variant="ghost" size="icon" className="rounded-full 2xl:hidden" aria-label="Search art">
            <Link href="/listings">
              <Search className="size-5" />
            </Link>
          </Button>

          {isPending ? (
            <Skeleton className="size-10 rounded-full" />
          ) : user ? (
            <>
            {user.role !== "admin" && <MessagesLink className="hidden sm:flex" />}
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger className="relative rounded-full focus-visible:ring-2 focus-visible:ring-ring" aria-label={unreadMessages ? `Account menu, ${unreadMessages} unread messages` : "Account menu"}>
                <Avatar className="size-10 border">
                  {user.image && <AvatarImage src={user.image} alt="" />}
                  <AvatarFallback className="bg-soft text-sm font-semibold">{initials(user.name)}</AvatarFallback>
                </Avatar>
                {unreadMessages > 0 && <span className="absolute right-0 top-0 size-3 rounded-full border-2 border-background bg-primary sm:hidden" aria-hidden />}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <span className="block font-semibold">{user.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {user.role !== "admin" && (
                  <DropdownMenuItem asChild>
                    <Link href={`/people/${user.id}`}>
                      <UserRound /> My profile
                    </Link>
                  </DropdownMenuItem>
                )}
                {studios?.map((studio) => (
                  <DropdownMenuItem key={studio._id} asChild>
                    <Link href={`/dashboard/studio/${studio._id}`}>
                      <Store /> <span className="truncate">{studio.name}</span>
                    </Link>
                  </DropdownMenuItem>
                ))}
                {user.role !== "admin" && (
                  <DropdownMenuItem asChild>
                    <Link href="/messages">
                      <MessageCircle /> Messages
                      {unreadMessages > 0 && <span className="ml-auto rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-5 text-primary-foreground">{unreadMessages}</span>}
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href={dashboardPath(user.role)}>
                    <LayoutDashboard /> Dashboard
                  </Link>
                </DropdownMenuItem>
                {user.role === "seller" && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/seller/listings">
                      <Palette /> My Listings
                    </Link>
                  </DropdownMenuItem>
                )}
                {user.role !== "admin" && (
                  <DropdownMenuItem asChild>
                    <Link href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"}>
                      <Package /> My Orders
                    </Link>
                  </DropdownMenuItem>
                )}
                {user.role !== "admin" && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href={`${dashboardPath(user.role)}/settings`}>
                        <Settings /> Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`${dashboardPath(user.role)}/settings#appearance`}>
                        <Palette /> Theme
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/about">
                    <Info /> About Khayal
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/contact">
                    <Mail /> Contact
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost" className="rounded-full">
                <Link href="/login">Login</Link>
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
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                <SearchBox className="mb-3" onSearch={() => setMenuOpen(false)} />
                <NavLinks vertical onNavigate={() => setMenuOpen(false)} />
                <Link
                  href="/rubai"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-base text-muted-foreground hover:text-foreground"
                >
                  <Sparkles className="size-4" aria-hidden /> Ask Rubai
                </Link>
                <div className="flex items-center justify-between rounded-lg px-3 py-2 text-base text-muted-foreground">
                  Theme
                  <ThemePicker />
                </div>
                {!user && (
                  <div className="mt-4 grid gap-2 border-t pt-4">
                    <Button asChild variant="outline" className="rounded-full">
                      <Link href="/login" onClick={() => setMenuOpen(false)}>
                        Login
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
  );
}
