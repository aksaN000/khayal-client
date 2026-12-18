"use client";

import { ChevronRight, Search } from "lucide-react";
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
import type { Role } from "@/lib/types";
import { authedFetch } from "@/lib/use-api";
import { initials } from "@/lib/utils";
import CommandPalette from "./CommandPalette";
import { findItem, navFor } from "./nav";

const ROLE_LABEL: Record<Role, string> = { user: "Explorer", seller: "Artist", admin: "Administrator" };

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
  user,
  children,
}: {
  role: Role;
  pendingSeller: boolean;
  user: { name: string; email: string; image?: string | null };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const nav = navFor(role, pendingSeller);
  const current = findItem(role, pendingSeller, pathname);
  const badges = useBadges(pathname);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const profileHref = nav.groups.flatMap((group) => group.items).find((item) => item.label === "My profile")?.href ?? nav.groups.at(-1)!.items.at(-1)!.href;
  const isMac = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform);

  return (
    <SidebarProvider className="min-h-[calc(100svh-5rem)] [--sidebar-width:15.5rem]!">
      <Sidebar className="top-20 !h-[calc(100svh-5rem)]">
        <SidebarContent className="gap-0 pt-2">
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
          <Link href={profileHref} className="flex items-center gap-3 border bg-card p-3 transition-colors hover:border-primary/50">
            <Avatar className="size-10">
              {user.image && <AvatarImage src={user.image} alt="" />}
              <AvatarFallback className="bg-soft font-semibold">{initials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{pendingSeller ? "Artist, waiting for approval" : ROLE_LABEL[role]}</p>
            </div>
          </Link>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-background">
        <div className="flex h-12 items-center gap-2 border-b px-4 sm:px-6 xl:px-10">
          <SidebarTrigger className="md:hidden" />
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <Link href={nav.groups[0].items[0].href} className="shrink-0 hover:text-foreground">
              {pendingSeller ? "Explorer" : nav.title} dashboard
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
