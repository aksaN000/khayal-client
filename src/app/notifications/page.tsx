import type { Metadata } from "next";
import NotificationsList from "@/components/layout/NotificationsList";
import { requireRole } from "@/lib/require-role";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };

export default async function NotificationsPage() {
  await requireRole("/notifications", "user", "seller", "admin");
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <h1 className="text-3xl leading-tight sm:text-4xl">Notifications</h1>
      <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">Follows, comments, orders, reviews and messages, newest first.</p>
      <NotificationsList />
    </div>
  );
}
