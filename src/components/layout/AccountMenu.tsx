"use client";

import { Building2, Info, LayoutDashboard, LogOut, Mail, MessageCircle, Package, Palette, Settings, Store, UserRound, Users } from "lucide-react";
import { personalLabel } from "@/components/dashboard/nav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MenuAction, MenuFace, MenuLink, MenuSection } from "@/components/ui/menu-parts";
import { useIdentity } from "@/lib/identity";
import { unreadFor, useUnreadCounts } from "@/lib/messages";
import { canIn, type MyStudio, useMyStudios } from "@/lib/studio";
import { dashboardPath, type SessionUser } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import { inboxFor } from "@/lib/workspace";
import IdentityChoices from "./IdentityChoices";

type User = SessionUser & { makesArt?: boolean | null; artistVerified?: boolean | null };

// Describes only what this member can actually open in the studio, so the menu never promises a page they cannot see.
function studioSummary(studio: MyStudio) {
  const parts = [canIn(studio, "works") && "works", canIn(studio, "orders") && "orders", canIn(studio, "team") && "the team"].filter(Boolean) as string[];
  if (!parts.length) return "What you look after for the studio";
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// tab: the same menu, opened from the phone's bottom bar ("You") instead of the header picture
export default function AccountMenu({ user, onLogout, tab = false }: { user: User; onLogout: () => void; tab?: boolean }) {
  const counts = useUnreadCounts();
  const admin = user.role === "admin";
  const studios = useMyStudios(!admin);
  const studio = useIdentity();
  const pendingSeller = user.role === "seller" && user.sellerStatus !== "approved";
  const role = user.role ?? "user";
  const label = personalLabel(role, pendingSeller, { makesArt: Boolean(user.makesArt), verified: Boolean(user.artistVerified) });
  const home = dashboardPath(role);
  const personal = { name: user.name, image: user.image ?? null, label, home };
  const answers = canIn(studio, "messages");
  const unread = studio ? (answers ? unreadFor(counts, studio._id) : 0) : counts.count;
  // unread messages waiting for your other identities
  const elsewhere = (studio ? counts.count : 0) + Object.entries(counts.studios).reduce((sum, [id, n]) => sum + (id === studio?._id ? 0 : n), 0);
  const face = studio ?? { name: user.name, image: user.image ?? null };
  const base = studio ? `/dashboard/studio/${studio._id}` : home;
  const total = unread + elsewhere;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "relative rounded-full focus-visible:ring-2 focus-visible:ring-ring",
          tab && "flex h-full w-full flex-col items-center justify-center gap-1 rounded-none text-[11px] text-muted-foreground",
        )}
        aria-label={`Account menu, using Khayal as ${face.name}${total ? `, ${total} unread ${total === 1 ? "message" : "messages"}` : ""}`}
      >
        {tab ? (
          <>
            <span className="relative">
              <Avatar className="size-6 border">
                {face.image && <AvatarImage src={face.image} alt="" />}
                <AvatarFallback className="bg-soft text-[9px] font-semibold">{initials(face.name)}</AvatarFallback>
              </Avatar>
              {elsewhere > 0 && <span className="absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-background bg-primary" aria-hidden />}
            </span>
            You
          </>
        ) : (
          <>
        <Avatar className="size-10 border">
          {face.image && <AvatarImage src={face.image} alt="" />}
          <AvatarFallback className="bg-soft text-sm font-semibold">{initials(face.name)}</AvatarFallback>
        </Avatar>
        {studio && (
          <span className="absolute -bottom-1 -right-1 rounded-full border-2 border-background">
            <MenuFace name={user.name} image={user.image ?? null} size={18} />
          </span>
        )}
        {total > 0 && <span className={cn("absolute right-0 top-0 size-3 rounded-full border-2 border-background bg-primary", !elsewhere && "sm:hidden")} aria-hidden />}
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={tab ? "top" : "bottom"} sideOffset={10} collisionPadding={12} className="w-[min(21rem,calc(100vw-1.5rem))] p-3">
        <div className="flex items-center gap-3 px-2 pb-3 pt-1">
          <MenuFace name={face.name} image={face.image} size={44} />
          <span className="min-w-0">
            <span className="block truncate font-display text-xl leading-tight">{face.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{studio ? `${user.name.split(" ")[0]}, ${studio.roleName}` : `${label} · ${user.email}`}</span>
          </span>
        </div>
        <DropdownMenuSeparator />
        <div className="flex flex-col gap-3 py-2">
          {studio ? (
            <MenuSection title="The studio">
              <MenuLink href={`/artists/${studio._id}`} icon={Store} title="Studio page" text="How others see the studio" />
              {answers && <MenuLink href={inboxFor(studio._id)} icon={MessageCircle} title="Inbox" text="Messages to the studio" badge={unread} />}
              <MenuLink href={base} icon={LayoutDashboard} title="Studio dashboard" text={studioSummary(studio)} />
              {canIn(studio, "team") && <MenuLink href={`${base}/team`} icon={Users} title="Team" text="People and roles" />}
              {canIn(studio, "settings") && <MenuLink href={`${base}/settings`} icon={Settings} title="Studio settings" text="Name, story, logo and cover" />}
            </MenuSection>
          ) : (
            <MenuSection title="You">
              {!admin && <MenuLink href={`/people/${user.id}`} icon={UserRound} title="My profile" text="How others see you" />}
              {!admin && <MenuLink href="/messages" icon={MessageCircle} title="Messages" text="Conversations with artists and collectors" badge={unread} />}
              <MenuLink href={home} icon={LayoutDashboard} title="Dashboard" text={admin ? "Run Khayal" : user.role === "seller" ? "Your works, sales and settings" : "Your purchases, saved works and settings"} />
              {!admin && <MenuLink href="/dashboard/user/orders" icon={Package} title="My purchases" text="Works you collected" />}
            </MenuSection>
          )}
          {studios && studios.length > 0 && <IdentityChoices personal={personal} studios={studios} current={studio} />}
          {studios && studios.length === 0 && !admin && <MenuLink href="/dashboard/studios" icon={Building2} title="Studios" text="Open a studio or answer an invitation" />}
        </div>
        <DropdownMenuSeparator />
        <div className="grid grid-cols-2 gap-x-1 py-1">
          {/* always your own settings; the studio's are listed with the studio above */}
          <MenuLink href={admin ? "/dashboard/admin/settings" : `${home}/settings`} icon={Settings} title="Settings" />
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
