import type { Metadata } from "next";
import FeedView from "@/components/community/FeedView";

export const metadata: Metadata = {
  title: "Feed",
  description: "Work in progress, sketches and new works from Bangladeshi artists and the people who love their work.",
};

export default function FeedPage() {
  return <FeedView />;
}
