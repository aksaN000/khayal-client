import type { Metadata } from "next";
import NotificationsList from "@/components/layout/NotificationsList";
import { requireRole } from "@/lib/require-role";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };

export default async function NotificationsPage() {
  await requireRole("/notifications", "user", "seller", "admin");
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-20 pt-12 sm:px-8">
      <h1 className="text-5xl">Notifications</h1>
      <p className="mt-2 text-muted-foreground">Follows, comments, orders, reviews and messages, newest first.</p>
      <NotificationsList />
    </div>
  );
}
