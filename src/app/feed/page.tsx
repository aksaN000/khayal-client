import type { Metadata } from "next";
import FeedView, { type FeedPage as FirstPage } from "@/components/community/FeedView";
import { apiFetch } from "@/lib/api";
import { getServerSession } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Feed",
  description: "Work in progress, sketches and new works from Bangladeshi artists and the people who love their work.",
};

export default async function FeedPage() {
  // signed-out visitors get the first Discover page with the HTML; signed-in people load their own feed
  const session = await getServerSession().catch(() => null);
  const first = session ? null : await apiFetch<FirstPage>("/posts/feed?tab=discover&limit=8").catch(() => null);
  return <FeedView first={first} />;
}
