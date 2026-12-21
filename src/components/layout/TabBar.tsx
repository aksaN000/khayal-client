"use client";

import { Bell, Home, LayoutGrid, MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useMessagingAs } from "@/lib/identity";
import { unreadFor, useUnreadCounts } from "@/lib/messages";
import { useLiveEvent } from "@/lib/realtime";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { inboxFor } from "@/lib/workspace";
import AccountMenu from "./AccountMenu";

type User = Parameters<typeof AccountMenu>[0]["user"];

// pages with their own bottom controls (a checkout's pay button, a conversation's typing box) or no account yet
const HIDDEN = [/^\/login/, /^\/register/, /^\/checkout/, /^\/receipt/];

// The places people come back to most, one tap away on a phone: home, the feed, messages, alerts and their account.
// Signed-in only, below tablet width; the header keeps search and the menu.
export default function TabBar({ user, onLogout }: { user: User; onLogout: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const admin = user.role === "admin";
  const voice = useMessagingAs().studio;
  const inbox = inboxFor(voice?._id ?? null);
  const unread = unreadFor(useUnreadCounts(), voice?._id ?? null);
  const alerts = useAlertCount();

  const inConversation = (pathname.startsWith("/messages") || pathname.endsWith("/inbox")) && (params.has("c") || params.has("to"));
  const hidden = inConversation || HIDDEN.some((pattern) => pattern.test(pathname));

  // the page and the floating buttons make room for the bar while it shows
  useEffect(() => {
    if (hidden) return;
    document.documentElement.dataset.tabbar = "";
    return () => {
      delete document.documentElement.dataset.tabbar;
    };
  }, [hidden]);

  if (hidden) return null;

  const tabs = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    { href: "/feed", label: "Feed", icon: LayoutGrid, active: pathname.startsWith("/feed") || pathname.startsWith("/posts") },
    ...(admin ? [] : [{ href: inbox, label: "Messages", icon: MessageCircle, active: pathname.startsWith("/messages") || pathname.endsWith("/inbox"), count: unread }]),
    { href: "/notifications", label: "Alerts", icon: Bell, active: pathname.startsWith("/notifications"), count: alerts },
  ];

  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden"
    >
      <ul className={cn("grid h-16", admin ? "grid-cols-4" : "grid-cols-5")}>
        {tabs.map(({ href, label, icon: Icon, active, count }) => (
          <li key={label}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={count ? `${label}, ${count} unread` : label}
              className={cn("relative flex h-full flex-col items-center justify-center gap-1 text-[11px]", active ? "font-semibold text-primary" : "text-muted-foreground")}
            >
              <span className="relative">
                <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                {count ? (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground">
                    {count > 9 ? "9+" : count}
                  </span>
                ) : null}
              </span>
              {label}
            </Link>
          </li>
        ))}
        <li>
          <AccountMenu user={user} onLogout={onLogout} tab />
        </li>
      </ul>
    </nav>
  );
}

// unread notes for the Alerts tab, kept fresh like the bell
function useAlertCount() {
  const [count, setCount] = useState(0);
  const load = useCallback(() => {
    authedFetch<{ unread: number }>("/notifications?limit=1")
      .then((data) => setCount(data.unread))
      .catch(() => null);
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(() => document.visibilityState === "visible" && load(), 60_000);
    return () => clearInterval(timer);
  }, [load]);
  useLiveEvent((event) => {
    if (event.kind === "notification") load();
  });
  return count;
}
