import { BadgeCheck, Brush, Building2, ChartColumn, Flag, FolderTree, GalleryHorizontalEnd, Heart, History, ImagePlus, Inbox, Mail, Palette, ReceiptText, Settings, Star, Store, TrendingUp, UserRound, Users, WalletCards, type LucideIcon } from "lucide-react";
import type { MyStudio } from "@/lib/studio";
import type { Role } from "@/lib/types";

export type NavItem = { href: string; label: string; icon: LucideIcon; description: string };
export type NavGroup = { label: string; items: NavItem[] };

// Everyone collects, artists with a shop included, so this group and its pages are shared.
const COLLECTING: NavGroup = {
  label: "Collecting",
  items: [
    { href: "/dashboard/user/orders", label: "My purchases", icon: ReceiptText, description: "Your orders: every work you collected, from payment to your wall." },
    { href: "/dashboard/user/saved", label: "Saved", icon: Heart, description: "Your collections and saved works, and which are still available." },
    { href: "/dashboard/user/reviews", label: "My reviews", icon: Star, description: "Reviews you wrote for studios after delivery." },
  ],
};

export const NAV: Record<Role, { title: string; groups: NavGroup[] }> = {
  user: {
    title: "Explorer",
    groups: [
      { label: "Home", items: [{ href: "/dashboard/user", label: "Overview", icon: ChartColumn, description: "Your purchases, saved works and reviews at a glance." }] },
      COLLECTING,
      {
        label: "You",
        items: [
          { href: "/dashboard/user/profile", label: "My profile", icon: UserRound, description: "What people see on your profile, and your details for delivery." },
          { href: "/dashboard/user/settings", label: "Settings", icon: Settings, description: "Privacy, notifications, blocked accounts and your account." },
          { href: "/dashboard/studios", label: "Studios", icon: Building2, description: "Studios you are part of, invitations, and opening a studio." },
        ],
      },
    ],
  },
  seller: {
    title: "Artist",
    groups: [
      { label: "Home", items: [{ href: "/dashboard/seller", label: "Overview", icon: ChartColumn, description: "What you collected and saved, and your shop in brief." }] },
      {
        label: "Your works",
        items: [
          { href: "/dashboard/seller/listings", label: "My works", icon: Palette, description: "Everything you offer, with review status and views." },
          { href: "/dashboard/seller/listings/create", label: "Add a work", icon: ImagePlus, description: "Send a new work for review." },
          { href: "/dashboard/seller/shows", label: "Shows", icon: GalleryHorizontalEnd, description: "Curate a show of works from the collection, online or in person." },
        ],
      },
      {
        label: "Business",
        items: [
          { href: "/dashboard/seller/business", label: "Business overview", icon: TrendingUp, description: "Sales, earnings, views and reviews over time." },
          { href: "/dashboard/seller/sales", label: "Sales", icon: WalletCards, description: "Orders for your works: ship them and follow each one." },
        ],
      },
      COLLECTING,
      {
        label: "You",
        items: [
          { href: "/dashboard/seller/profile", label: "My profile", icon: UserRound, description: "You as an artist: photo, story and personal posts." },
          { href: "/dashboard/seller/studio", label: "Shop settings", icon: Store, description: "Your shop under your own name: story and cover." },
          { href: "/dashboard/seller/settings", label: "Settings", icon: Settings, description: "Privacy, notifications, blocked accounts and your account." },
          { href: "/dashboard/studios", label: "Studios", icon: Building2, description: "Studios you are part of, invitations, and opening a studio." },
        ],
      },
    ],
  },
  admin: {
    title: "Admin",
    groups: [
      {
        label: "Home",
        items: [
          { href: "/dashboard/admin", label: "Overview", icon: ChartColumn, description: "The whole platform at a glance, with what needs attention." },
          { href: "/dashboard/admin/log", label: "Team log", icon: History, description: "Who on the team did what, and when." },
        ],
      },
      {
        label: "People",
        items: [
          { href: "/dashboard/admin/users", label: "Users", icon: Users, description: "Search everyone, suspend or promote accounts." },
          { href: "/dashboard/admin/sellers", label: "Artists", icon: BadgeCheck, description: "Review artist applications and manage studios." },
        ],
      },
      {
        label: "Catalogue",
        items: [
          { href: "/dashboard/admin/listings", label: "Works", icon: Palette, description: "Review, feature or remove works." },
          { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree, description: "Create, edit and hide categories." },
          { href: "/dashboard/admin/shows", label: "Shows", icon: GalleryHorizontalEnd, description: "Curate shows, and review shows proposed by studios and artists." },
        ],
      },
      {
        label: "Money",
        items: [
          { href: "/dashboard/admin/orders", label: "Orders", icon: ReceiptText, description: "Every order, with payment and delivery status." },
          { href: "/dashboard/admin/transactions", label: "Transactions", icon: WalletCards, description: "Payments, refunds and Khayal fees." },
        ],
      },
      {
        label: "Trust",
        items: [
          { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star, description: "Hide abusive or fake reviews." },
          { href: "/dashboard/admin/reports", label: "Reports", icon: Flag, description: "Content people reported for a closer look." },
          { href: "/dashboard/admin/messages", label: "Contact notes", icon: Inbox, description: "Notes sent through the contact page." },
          { href: "/dashboard/admin/letters", label: "Letters", icon: Mail, description: "Who signed up for Letters from Khayal." },
        ],
      },
      {
        label: "Account",
        items: [{ href: "/dashboard/admin/settings", label: "Settings", icon: Settings, description: "Your password and where you are signed in." }],
      },
    ],
  },
};

export type ArtistState = { makesArt: boolean; verified: boolean };

const VERIFY_ITEM: NavItem = { href: "/dashboard/user/become-seller", label: "Get verified", icon: Brush, description: "Get the verified artist tick, and open a shop if you want to sell." };
const SELL_ITEM: NavItem = { href: "/dashboard/user/become-seller", label: "Sell your work", icon: Store, description: "Open a shop under your own name and offer your work to collectors." };
const SHOWS_ITEM: NavItem = { href: "/dashboard/user/shows", label: "Shows", icon: GalleryHorizontalEnd, description: "Curate a show of works from the collection, online or in person." };
const APPLICATION_ITEM: NavItem = { href: "/dashboard/user/become-seller", label: "Your application", icon: Brush, description: "Where your verification or shop application stands." };

export function navFor(role: Role, pendingSeller: boolean, artist: ArtistState = { makesArt: false, verified: false }) {
  if (role !== "user" && !pendingSeller) return NAV[role];
  const extra = pendingSeller ? [APPLICATION_ITEM] : artist.makesArt ? (artist.verified ? [SHOWS_ITEM, SELL_ITEM] : [VERIFY_ITEM]) : [];
  const title = artist.makesArt || pendingSeller ? "Artist" : NAV.user.title;
  if (!extra.length) return { ...NAV.user, title };
  return { ...NAV.user, title, groups: NAV.user.groups.map((group) => (group.label === "You" ? { ...group, items: [...group.items, ...extra] } : group)) };
}

export function personalLabel(role: Role, pendingSeller: boolean, artist: ArtistState) {
  if (role === "admin") return "Administrator";
  if (pendingSeller) return "Artist, waiting for approval";
  if (role === "seller") return "Artist with a shop";
  if (artist.verified) return "Verified artist";
  return artist.makesArt ? "Artist" : "Explorer";
}

export function studioNav(studio: Pick<MyStudio, "_id" | "name" | "permissions">): { title: string; groups: NavGroup[] } {
  const base = `/dashboard/studio/${studio._id}`;
  const can = (permission: MyStudio["permissions"][number]) => studio.permissions.includes(permission);
  const groups: NavGroup[] = [
    { label: "Home", items: [{ href: base, label: "Overview", icon: ChartColumn, description: can("orders") ? "Sales, views, reviews and what needs attention." : "What your role covers in the studio." }] },
    {
      label: "Works",
      items: can("works")
        ? [
            { href: `${base}/listings`, label: "Works", icon: Palette, description: "Everything the studio offers, with review status and views." },
            { href: `${base}/listings/create`, label: "Add a work", icon: ImagePlus, description: "Send a new work for review." },
          ]
        : [],
    },
    { label: "Shows", items: can("shows") ? [{ href: `${base}/shows`, label: "Shows", icon: GalleryHorizontalEnd, description: "Shows the studio curates, online or at its own space." }] : [] },
    { label: "Business", items: can("orders") ? [{ href: `${base}/sales`, label: "Sales", icon: WalletCards, description: "Orders for the studio's works: ship them and follow each one." }] : [] },
    { label: "People", items: can("messages") ? [{ href: `${base}/inbox`, label: "Inbox", icon: Inbox, description: "Messages to the studio, shared with everyone who answers them." }] : [] },
    {
      label: "Studio",
      items: [
        { href: `${base}/team`, label: "Team", icon: Users, description: "People in the studio, their roles and invitations." },
        ...(can("settings") ? [{ href: `${base}/settings`, label: "Studio settings", icon: Store, description: "Name, story, logo and cover." }] : []),
      ],
    },
  ];
  return { title: studio.name, groups: groups.filter((group) => group.items.length) };
}

export function findIn(groups: NavGroup[], pathname: string) {
  const items = groups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })));
  // the overview sits at the root of every dashboard, so it only counts as current on its own page
  const home = groups[0]?.items[0]?.href;
  return items.filter((item) => pathname === item.href || (item.href !== home && pathname.startsWith(`${item.href}/`))).sort((a, b) => b.href.length - a.href.length)[0] ?? null;
}
