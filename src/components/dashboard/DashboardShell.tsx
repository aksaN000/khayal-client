"use client";

import {
  BadgeCheck,
  Brush,
  ChartColumn,
  FolderTree,
  Heart,
  Inbox,
  Flag,
  Palette,
  ReceiptText,
  ShoppingBag,
  Star,
  Store,
  UserRound,
  Users,
  WalletCards,
  ImagePlus,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import type { Role } from "@/lib/types";
import { initials } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: Record<Role, { title: string; items: NavItem[] }> = {
  user: {
    title: "Explorer",
    items: [
      { href: "/dashboard/user", label: "Overview", icon: ChartColumn },
      { href: "/dashboard/user/orders", label: "My orders", icon: ReceiptText },
      { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
      { href: "/dashboard/user/reviews", label: "My reviews", icon: Star },
      { href: "/dashboard/user/become-seller", label: "Become an artist", icon: Brush },
      { href: "/dashboard/user/profile", label: "Profile", icon: UserRound },
    ],
  },
  seller: {
    title: "Artist",
    items: [
      { href: "/dashboard/seller", label: "Overview", icon: ChartColumn },
      { href: "/dashboard/seller/listings", label: "My works", icon: Palette },
      { href: "/dashboard/seller/listings/create", label: "Add a work", icon: ImagePlus },
      { href: "/dashboard/seller/sales", label: "Sales", icon: WalletCards },
      { href: "/dashboard/seller/purchases", label: "My purchases", icon: ShoppingBag },
      { href: "/dashboard/seller/profile", label: "Studio profile", icon: Store },
    ],
  },
  admin: {
    title: "Admin",
    items: [
      { href: "/dashboard/admin", label: "Overview", icon: ChartColumn },
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      { href: "/dashboard/admin/sellers", label: "Artists", icon: BadgeCheck },
      { href: "/dashboard/admin/listings", label: "Works", icon: Palette },
      { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/dashboard/admin/orders", label: "Orders", icon: ReceiptText },
      { href: "/dashboard/admin/transactions", label: "Transactions", icon: WalletCards },
      { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
      { href: "/dashboard/admin/reports", label: "Reports", icon: Flag },
      { href: "/dashboard/admin/messages", label: "Messages", icon: Inbox },
    ],
  },
};

const ROLE_LABEL: Record<Role, string> = { user: "Explorer", seller: "Artist", admin: "Administrator" };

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
  const nav = pendingSeller ? NAV.user : NAV[role];
  const current = nav.items
    .map((item) => item.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
  const profileHref = nav.items[nav.items.length - 1].href;

  return (
    <SidebarProvider className="min-h-[calc(100svh-5rem)] [--sidebar-width:15rem]!">
      <Sidebar className="top-20 !h-[calc(100svh-5rem)]">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{pendingSeller ? "Artist (waiting for approval)" : `${nav.title} dashboard`}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {nav.items.map(({ href, label, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton asChild isActive={href === current} tooltip={label}>
                      <Link href={href}>
                        <Icon /> <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Link href={profileHref} className="flex items-center gap-3 border bg-card p-3 transition-colors hover:border-primary/50">
            <Avatar className="size-10">
              {user.image && <AvatarImage src={user.image} alt="" />}
              <AvatarFallback className="bg-soft font-semibold">{initials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{pendingSeller ? "Artist, pending" : ROLE_LABEL[role]}</p>
            </div>
          </Link>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-background">
        <div className="flex items-center gap-2 border-b px-4 py-2 md:hidden">
          <SidebarTrigger />
          <span className="text-sm font-medium">{nav.title} menu</span>
        </div>
        <div className="w-full max-w-[1300px] px-4 py-8 sm:px-6 xl:px-10">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
