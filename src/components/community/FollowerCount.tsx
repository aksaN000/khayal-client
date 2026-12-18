"use client";

import { useFollowerCount } from "@/lib/live-state";

export default function FollowerCount({ userId, count }: { userId: string; count: number }) {
  const live = useFollowerCount(userId, count);
  return (
    <span>
      <b className="text-foreground">{live}</b> follower{live === 1 ? "" : "s"}
    </span>
  );
}
