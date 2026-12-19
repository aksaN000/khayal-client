"use client";

import { Building2, Check, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
} from "@/components/ui/sidebar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { type MyStudio, useMyStudios } from "@/lib/studio";
import { dashboardPath, type Role } from "@/lib/types";
import { authedFetch } from "@/lib/use-api";
import { initials } from "@/lib/utils";
import CommandPalette from "./CommandPalette";
import { type ArtistState, findIn, navFor, personalLabel, studioNav } from "./nav";
import { sellerHref, studioIdFrom, workspaceBase } from "@/lib/workspace";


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
    return () => {
      active = false;
      window.clearInterval(timer);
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

  return (
    <SidebarProvider className="min-h-[calc(100svh-5rem)] [--sidebar-width:15.5rem]!">
      <Sidebar className="top-20 !h-[calc(100svh-5rem)]">
        <SidebarContent className="gap-0 pt-2">
          {studios && (studios.length > 0 || studioId) && <WorkspaceSwitcher studios={studios} current={studio ?? null} personal={{ name: user.name, image: user.image ?? null, href: dashboardPath(role), label: personal }} />}
          <div className="px-3 pb-1 pt-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-9 w-full items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-foreground/40"
            >
              <Search className="size-4" aria-hidden />
              Jump to...
              <kbd className="ml-auto rounded border px-1.5 text-[11px]">{isMac ? "⌘" : "Ctrl"} K</kbd>
            </button>
          </div>
          {nav.groups.map((group) => (
            <SidebarGroup key={group.label} className="py-1">
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map(({ href, label, icon: Icon }) => (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton asChild isActive={href === current?.href} tooltip={label}>
                        <Link href={href}>
                          <Icon /> <span>{label}</span>
                        </Link>
                      </SidebarMenuButton>
                      {badges[href] ? (
                        <SidebarMenuBadge className="rounded-full bg-primary px-1.5 text-[11px] text-primary-foreground" aria-label={`${badges[href]} waiting`}>
                          {badges[href]}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <Link href={studio ? `/artists/${studio._id}` : profileHref} className="flex items-center gap-3 border bg-card p-3 transition-colors hover:border-primary/50">
            <Avatar className="size-10">
              {(studio ? studio.image : user.image) && <AvatarImage src={(studio ? studio.image : user.image)!} alt="" />}
              <AvatarFallback className="bg-soft font-semibold">{initials(studio?.name ?? user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{studio?.name ?? user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{studio ? `${user.name.split(" ")[0]}, ${studio.roleName}` : personal}</p>
            </div>
          </Link>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-background">
        <div className="flex h-12 items-center gap-2 border-b px-4 sm:px-6 xl:px-10">
          <SidebarTrigger className="md:hidden" />
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <Link href={nav.groups[0].items[0].href} className="shrink-0 hover:text-foreground">
              {studioId ? nav.title : `${nav.title} dashboard`}
            </Link>
            {current && current.href !== nav.groups[0].items[0].href && (
              <>
                <ChevronRight className="size-3.5 shrink-0" aria-hidden />
                <span className="shrink-0">{current.group}</span>
                <ChevronRight className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate text-foreground">{current.label}</span>
              </>
            )}
          </nav>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-soft md:hidden"
            aria-label="Jump to a page"
          >
            <Search className="size-4" />
          </button>
        </div>
        <div className="w-full max-w-[1320px] px-4 py-8 sm:px-6 xl:px-10">{children}</div>
      </SidebarInset>
      <CommandPalette groups={nav.groups} open={paletteOpen} onOpenChange={setPaletteOpen} />
    </SidebarProvider>
  );
}

function WorkspaceSwitcher({ studios, current, personal }: { studios: MyStudio[]; current: MyStudio | null; personal: { name: string; image: string | null; href: string; label: string } }) {
  const shown = current ? { name: current.name, image: current.image, label: current.roleName } : personal;
  return (
    <div className="px-3 pt-2">
      <p className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Working as</p>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-md border bg-background p-2 text-left transition-colors hover:border-foreground/40">
          <Avatar className="size-8">
            {shown.image && <AvatarImage src={shown.image} alt="" />}
            <AvatarFallback className="bg-soft text-xs font-semibold">{initials(shown.name)}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{shown.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{shown.label}</span>
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Switch to</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link href={personal.href}>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{personal.name} (you)</span>
                <span className="block truncate text-xs text-muted-foreground">{personal.label}</span>
              </span>
              {!current && <Check className="size-4" aria-label="Current" />}
            </Link>
          </DropdownMenuItem>
          {studios.map((item) => (
            <DropdownMenuItem key={item._id} asChild>
              <Link href={`/dashboard/studio/${item._id}`}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{item.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{item.roleName}</span>
                </span>
                {current?._id === item._id && <Check className="size-4" aria-label="Current" />}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard/studios">
              <Building2 /> Studios and invitations
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
