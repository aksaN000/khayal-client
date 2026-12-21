"use client";

import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { studioNav } from "@/components/dashboard/nav";
import { MenuAction, MenuFace, MenuSection } from "@/components/ui/menu-parts";
import { currentIdentity, setIdentity } from "@/lib/identity";
import { unreadFor, useUnreadCounts } from "@/lib/messages";
import type { MyStudio } from "@/lib/studio";

export type Personal = { name: string; image: string | null; label: string; home: string };

// The kind of dashboard page you are on, so a switch can land on the same kind of page for the other identity.
type Kind = "create" | "works" | "shows" | "sales" | "settings" | "inbox" | "team";
const KINDS: [RegExp, Kind][] = [
  [/^\/dashboard\/(seller|studio\/[^/]+)\/listings\/create/, "create"],
  [/^\/dashboard\/(seller|studio\/[^/]+)\/listings/, "works"],
  [/^\/dashboard\/(seller|user|studio\/[^/]+)\/shows/, "shows"],
  [/^\/dashboard\/(seller|studio\/[^/]+)\/sales/, "sales"],
  [/^\/dashboard\/(seller\/studio|studio\/[^/]+\/settings)/, "settings"],
  [/^\/dashboard\/studio\/[^/]+\/inbox/, "inbox"],
  [/^\/dashboard\/(studios|studio\/[^/]+\/team)/, "team"],
];
const STUDIO_PAGE: Record<Kind, string> = { create: "listings/create", works: "listings", shows: "shows", sales: "sales", settings: "settings", inbox: "inbox", team: "team" };
// your own pages; an artist with a shop has all of them, everyone else falls back to their overview
const SHOP_PAGE: Record<Kind, string> = { create: "/dashboard/seller/listings/create", works: "/dashboard/seller/listings", shows: "/dashboard/seller/shows", sales: "/dashboard/seller/sales", settings: "/dashboard/seller/studio", inbox: "/messages", team: "/dashboard/studios" };

export function matchingPage(pathname: string, studio: MyStudio | null, personal: Personal) {
  const kind = KINDS.find(([pattern]) => pattern.test(pathname))?.[1];
  if (studio) {
    const base = `/dashboard/studio/${studio._id}`;
    if (!kind) return base;
    const target = `${base}/${STUDIO_PAGE[kind]}`;
    // only a page this member's role opens, as listed in the studio's own sidebar
    const allowed = studioNav(studio).groups.some((group) => group.items.some((item) => item.href === target));
    return allowed ? target : base;
  }
  if (!kind) return personal.home;
  if (kind === "inbox" || kind === "team") return SHOP_PAGE[kind];
  return personal.home === "/dashboard/seller" ? SHOP_PAGE[kind] : personal.home;
}

// Choosing who you use Khayal as. On a dashboard it also takes you to the same kind of page for that identity
// (Works to Works, Orders to Sales, settings to settings), or to its overview when there is no such page.
export function useSwitchIdentity(personal: Personal) {
  const router = useRouter();
  const pathname = usePathname();
  return (studio: MyStudio | null) => {
    const before = currentIdentity();
    const moved = pathname.startsWith("/dashboard");
    setIdentity(studio?._id ?? null);
    if (moved) router.push(matchingPage(pathname, studio, personal));
    // the same words as every other way of switching, with a way back
    toast(studio ? `You are now working as ${studio.name}` : "You are working as yourself again", {
      description: studio ? "Messages, posts and replies you send go out as the studio." : "Messages, posts and replies you send go out under your own name.",
      action: {
        label: "Switch back",
        onClick: () => {
          setIdentity(before);
          if (moved) router.back();
        },
      },
    });
  };
}

export default function IdentityChoices({ personal, studios, current, title = "Use Khayal as" }: { personal: Personal; studios: MyStudio[]; current: MyStudio | null; title?: string }) {
  const counts = useUnreadCounts();
  const choose = useSwitchIdentity(personal);
  const style = (active: boolean) => (active ? "bg-soft" : undefined);
  return (
    <MenuSection title={title}>
      <MenuAction
        onSelect={() => current && choose(null)}
        lead={<MenuFace name={personal.name} image={personal.image} size={28} />}
        title={`${personal.name} (you)`}
        text={personal.label}
        badge={current ? unreadFor(counts, null) : 0}
        className={style(!current)}
      />
      {studios.map((studio) => (
        <MenuAction
          key={studio._id}
          onSelect={() => current?._id !== studio._id && choose(studio)}
          lead={<MenuFace name={studio.name} image={studio.image} size={28} />}
          title={studio.name}
          text={studio.roleName}
          badge={current?._id === studio._id ? 0 : unreadFor(counts, studio._id)}
          className={style(current?._id === studio._id)}
        />
      ))}
    </MenuSection>
  );
}
