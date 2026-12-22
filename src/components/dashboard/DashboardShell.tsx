"use client";

import { Building2, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MenuLink } from "@/components/ui/menu-parts";
import IdentityChoices, { type Personal } from "@/components/layout/IdentityChoices";
import { type MyStudio, useMyStudios } from "@/lib/studio";
import { dashboardPath, type Role } from "@/lib/types";
import { authedFetch, CHANGED_EVENT } from "@/lib/use-api";
import { initials } from "@/lib/utils";
import CommandPalette, { type PaletteSearch } from "./CommandPalette";
import { type ArtistState, findIn, navFor, personalLabel, studioNav } from "./nav";
import { sellerHref, studioIdFrom, workspaceBase } from "@/lib/workspace";


// what each sidebar count is counting, said in words for screen readers and on hover
const BADGE_WORDS: [RegExp, string][] = [
  [/\/user\/orders$/, "on the way: confirm when it arrives"],
  [/\/admin\/listings$/, "works to review"],
  [/\/listings$/, "works sent back to fix"],
  [/\/sales$/, "to ship or answer"],
  [/\/admin\/orders$/, "orders that need a look"],
  [/\/sellers$/, "applications to review"],
  [/\/messages$/, "unread notes"],
  [/\/reports$/, "open reports"],
  [/\/categories$/, "suggested categories"],
  [/\/shows$/, "shows to review"],
];
const badgeWords = (href: string, count: number) => `${count} ${BADGE_WORDS.find(([pattern]) => pattern.test(href))?.[1] ?? "waiting"}`;

function useBadges(pathname: string) {
  const [badges, setBadges] = useState<Record<string, number>>({});
  useEffect(() => {
    let active = true;
    const load = () =>
      authedFetch<Record<string, number>>("/analytics/badges")
        .then((data) => active && setBadges(data))
        .catch(() => undefined);
    load();
    const timer = window.setInterval(load, 60_000);
    window.addEventListener(CHANGED_EVENT, load);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener(CHANGED_EVENT, load);
    };
  }, [pathname]);
  return badges;
}

export default function DashboardShell({
  role,
  pendingSeller,
  artist,
  user,
  children,
}: {
  role: Role;
  pendingSeller: boolean;
  artist: ArtistState;
  user: { name: string; email: string; image?: string | null };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const studioId = studioIdFrom(pathname);
  const studios = useMyStudios(role !== "admin");
  const studio = studios?.find((item) => item._id === studioId);
  const nav = studioId ? studioNav(studio ?? { _id: studioId, name: "Studio", permissions: [] }) : navFor(role, pendingSeller, artist);
  const current = findIn(nav.groups, pathname);
  const personal = personalLabel(role, pendingSeller, artist);
  const base = workspaceBase(pathname);
  const badges = Object.fromEntries(Object.entries(useBadges(pathname)).map(([href, n]) => [studioId ? sellerHref(href, base) : href, n]));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const profileHref = nav.groups.flatMap((group) => group.items).find((item) => item.label === "My profile")?.href ?? nav.groups.at(-1)!.items.at(-1)!.href;
  const isMac = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform);
  // on laptops narrower than 1280px the sidebar starts folded to icons so tables keep their columns; the toggle keeps the person's choice
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const [chosen, setChosen] = useState<boolean | null>(null);

  return (
    <SidebarProvider open={chosen ?? !narrow} onOpenChange={setChosen} className="min-h-[calc(100svh-4rem-var(--tabbar,0px))] sm:min-h-[calc(100svh-5rem-var(--tabbar,0px))] [--sidebar-width:15.5rem]!">
      <Sidebar collapsible="icon" className="top-20 !h-[calc(100svh-5rem)]">
        <SidebarContent className="gap-0 pt-2">
          {studios && (studios.length > 0 || studioId) && <WorkspaceSwitcher studios={studios} current={studio ?? null} personal={{ name: user.name, image: user.image ?? null, home: dashboardPath(role), label: personal }} />}
          <div className="px-3 pb-1 pt-2 group-data-[collapsible=icon]:px-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Jump to a page"
              className="flex h-9 w-full items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-foreground/40 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <Search className="size-4 shrink-0" aria-hidden />
              <span className="group-data-[collapsible=icon]:hidden">Jump to...</span>
              <kbd className="ml-auto rounded border px-1.5 text-[11px] group-data-[collapsible=icon]:hidden pointer-coarse:hidden">{isMac ? "⌘" : "Ctrl"} K</kbd>
            </button>
          </div>
          <nav aria-label="Dashboard">
          {nav.groups.map((group) => (
            <SidebarGroup key={group.label} className="py-1">
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map(({ href, label, icon: Icon }) => (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton asChild isActive={href === current?.href} tooltip={label} className="data-[active=true]:bg-primary/12 data-[active=true]:font-semibold">
                        <Link href={href}>
                          <Icon /> <span>{label}</span>
                        </Link>
                      </SidebarMenuButton>
                      {badges[href] ? (
                        <>
                          <SidebarMenuBadge className="rounded-full bg-primary px-1.5 text-[11px] text-primary-foreground! peer-hover/menu-button:text-primary-foreground! peer-data-[active=true]/menu-button:text-primary-foreground!" aria-label={badgeWords(href, badges[href])} title={badgeWords(href, badges[href])}>
                            {badges[href]}
                          </SidebarMenuBadge>
                          {/* folded to icons, the count has no room; a dot still says something is waiting */}
                          <span className="pointer-events-none absolute right-1 top-1 hidden size-2 rounded-full bg-primary group-data-[collapsible=icon]:block" aria-hidden />
                        </>
                      ) : null}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
          </nav>
        </SidebarContent>
        {/* who you are, at the foot; with studios the "Working as" switcher at the top already says it */}
        {!(studios && (studios.length > 0 || studioId)) && (
        <SidebarFooter>
          <Link
            href={studio ? `/artists/${studio._id}` : profileHref}
            className="flex items-center gap-3 border bg-card p-3 transition-colors hover:border-primary/50 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0"
          >
            <Avatar className="size-10">
              {(studio ? studio.image : user.image) && <AvatarImage src={(studio ? studio.image : user.image)!} alt="" />}
              <AvatarFallback className="bg-soft font-semibold">{initials(studio?.name ?? user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold">{studio?.name ?? user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{studio ? `${user.name.split(" ")[0]}, ${studio.roleName}` : personal}</p>
            </div>
          </Link>
        </SidebarFooter>
        )}
      </Sidebar>
      <SidebarInset className="min-w-0 bg-background">
        <div className="flex h-12 items-center gap-2 border-b px-4 sm:px-6 xl:px-10">
          <MenuToggle />
          <nav aria-label="Breadcrumb" className="touch-hits flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <Link href={nav.groups[0].items[0].href} className="shrink-0 hover:text-foreground">
              {/* until the studio's name arrives, a quiet placeholder rather than a stand-in name that then changes */}
              {studioId ? studio ? nav.title : <span className="inline-block h-3.5 w-24 animate-pulse bg-soft align-middle" aria-label="Loading the studio" /> : `${nav.title} dashboard`}
            </Link>
            {current && current.href !== nav.groups[0].items[0].href && (
              <>
                {current.group !== current.label && (
                  <>
                    <ChevronRight className="size-3.5 shrink-0 max-sm:hidden" aria-hidden />
                    <span className="shrink-0 max-sm:hidden">{current.group}</span>
                  </>
                )}
                {/* the page's own title says where you are, so a phone keeps just the dashboard's name */}
                <ChevronRight className="size-3.5 shrink-0 max-sm:hidden" aria-hidden />
                <span className="truncate text-foreground max-sm:hidden">{current.label}</span>
              </>
            )}
          </nav>
        </div>
        <div data-skip-target tabIndex={-1} className="w-full max-w-[1320px] px-4 pt-6 pb-8 outline-none sm:px-6 sm:pt-8 md:pb-24 xl:px-10 2xl:max-w-none">
          {children}
        </div>
      </SidebarInset>
      <CommandPalette groups={nav.groups} open={paletteOpen} onOpenChange={setPaletteOpen} searchIn={role === "admin" ? ADMIN_SEARCHES : []} />
      <CloseOnNavigate pathname={pathname} />
    </SidebarProvider>
  );
}

// the toggle says whether the menu is open, for screen readers
function MenuToggle() {
  const { open, openMobile, isMobile } = useSidebar();
  return <SidebarTrigger aria-label="Show or hide the menu" aria-expanded={isMobile ? openMobile : open} />;
}

// on a phone the menu is a sheet over the page; once a link or a workspace is chosen it should get out of the way
function CloseOnNavigate({ pathname }: { pathname: string }) {
  const { setOpenMobile } = useSidebar();
  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);
  return null;
}

// for the team, typed words can also be searched in the main lists straight from Ctrl+K
const ADMIN_SEARCHES: PaletteSearch[] = [
  { label: "Search people", href: (q) => `/dashboard/admin/users?search=${encodeURIComponent(q)}`, section: "People" },
  { label: "Search orders", href: (q) => `/dashboard/admin/orders?q=${encodeURIComponent(q)}`, section: "Money" },
  { label: "Search works", href: (q) => `/dashboard/admin/listings?status=&search=${encodeURIComponent(q)}`, section: "Catalogue" },
];

const NARROW = "(max-width: 1279px)";

function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function WorkspaceSwitcher({ studios, current, personal }: { studios: MyStudio[]; current: MyStudio | null; personal: Personal }) {
  const shown = current ? { name: current.name, image: current.image, label: current.roleName } : personal;
  return (
    <div className="px-3 pt-2 group-data-[collapsible=icon]:px-2">
      <p className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground group-data-[collapsible=icon]:hidden">Working as</p>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Working as ${shown.name}. Switch`}
          className="flex w-full items-center gap-2.5 rounded-md border bg-background p-2 text-left transition-colors hover:border-foreground/40 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:p-0"
        >
          <Avatar className="size-8">
            {shown.image && <AvatarImage src={shown.image} alt="" />}
            <AvatarFallback className="bg-soft text-xs font-semibold">{initials(shown.name)}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-semibold">{shown.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{shown.label}</span>
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-72 p-3">
          <IdentityChoices personal={personal} studios={studios} current={current} title="Switch to" />
          <DropdownMenuSeparator className="my-2" />
          <MenuLink href="/dashboard/studios" icon={Building2} title="Studios and invitations" text="Join, open or manage a studio" />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
