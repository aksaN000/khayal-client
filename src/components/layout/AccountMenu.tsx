"use client";

import { Info, LayoutDashboard, LogOut, Mail, MessageCircle, Package, Palette, Settings, UserRound } from "lucide-react";
import { personalLabel } from "@/components/dashboard/nav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MenuAction, MenuFace, MenuLink, MenuSection } from "@/components/ui/menu-parts";
import { useUnreadMessages } from "@/lib/messages";
import { useMyStudios } from "@/lib/studio";
import { dashboardPath, type SessionUser } from "@/lib/types";
import { initials } from "@/lib/utils";

type User = SessionUser & { makesArt?: boolean | null; artistVerified?: boolean | null };

export default function AccountMenu({ user, onLogout }: { user: User; onLogout: () => void }) {
  const unread = useUnreadMessages();
  const admin = user.role === "admin";
  const studios = useMyStudios(!admin);
  const pendingSeller = user.role === "seller" && user.sellerStatus !== "approved";
  const role = user.role ?? "user";
  const label = personalLabel(role, pendingSeller, { makesArt: Boolean(user.makesArt), verified: Boolean(user.artistVerified) });
  const home = dashboardPath(role);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="relative rounded-full focus-visible:ring-2 focus-visible:ring-ring" aria-label={unread ? `Account menu, ${unread} unread messages` : "Account menu"}>
        <Avatar className="size-10 border">
          {user.image && <AvatarImage src={user.image} alt="" />}
          <AvatarFallback className="bg-soft text-sm font-semibold">{initials(user.name)}</AvatarFallback>
        </Avatar>
        {unread > 0 && <span className="absolute right-0 top-0 size-3 rounded-full border-2 border-background bg-primary sm:hidden" aria-hidden />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-[min(21rem,calc(100vw-1.5rem))] p-3">
        <div className="flex items-center gap-3 px-2 pb-3 pt-1">
          <MenuFace name={user.name} image={user.image ?? null} size={44} />
          <span className="min-w-0">
            <span className="block truncate font-display text-xl leading-tight">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">
              {label} · {user.email}
            </span>
          </span>
        </div>
        <DropdownMenuSeparator />
        <div className="flex flex-col gap-3 py-2">
          <MenuSection title="You">
            {!admin && <MenuLink href={`/people/${user.id}`} icon={UserRound} title="My profile" text="How others see you" />}
            {!admin && <MenuLink href="/messages" icon={MessageCircle} title="Messages" text="Conversations with artists and collectors" badge={unread} />}
            <MenuLink href={home} icon={LayoutDashboard} title="Dashboard" text={admin ? "Run Khayal" : "Your works, orders and settings"} />
            {!admin && <MenuLink href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} icon={Package} title="My orders" text="Works you collected" />}
          </MenuSection>
          {studios && studios.length > 0 && (
            <MenuSection title="Your studios">
              {studios.map((studio) => (
                <MenuLink key={studio._id} href={`/dashboard/studio/${studio._id}`} lead={<MenuFace name={studio.name} image={studio.image} size={28} />} title={studio.name} text={studio.roleName} />
              ))}
            </MenuSection>
          )}
        </div>
        <DropdownMenuSeparator />
        <div className="grid grid-cols-2 gap-x-1 py-1">
          {!admin && <MenuLink href={`${home}/settings`} icon={Settings} title="Settings" />}
          {!admin && <MenuLink href={`${home}/settings#appearance`} icon={Palette} title="Theme" />}
          <MenuLink href="/about" icon={Info} title="About Khayal" />
          <MenuLink href="/contact" icon={Mail} title="Contact" />
        </div>
        <DropdownMenuSeparator />
        <MenuAction onSelect={onLogout} icon={LogOut} title="Log out" className="mt-1" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
