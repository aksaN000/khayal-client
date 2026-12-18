"use client";

import { useCallback, useEffect, useState } from "react";
import Pagination from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import type { FeedItem } from "@/lib/community";
import { authedFetch } from "@/lib/use-api";
import PostCard from "./PostCard";
import { useLoginGate } from "./useLoginGate";

export default function ProfilePosts({ authorId, as, emptyText }: { authorId: string; as?: "self" | "studio"; emptyText: string }) {
  const { session } = useLoginGate();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: FeedItem[]; meta: { page: number; totalPages: number } } | null>(null);

  const load = useCallback(() => {
    const path = `/posts/feed?author=${authorId}${as ? `&as=${as}` : ""}&page=${page}&limit=6`;
    (session ? authedFetch<typeof data>(path) : apiFetch<typeof data>(path)).then(setData).catch(() => setData({ items: [], meta: { page: 1, totalPages: 1 } }));
  }, [authorId, as, page, session]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) return <div className="h-64 animate-pulse bg-soft" />;
  if (data.items.length === 0) return <p className="bg-mat p-10 text-center text-muted-foreground">{emptyText}</p>;
  return (
    <div className="mx-auto flex max-w-[680px] flex-col gap-9">
      {data.items.map((item) => (item.type === "post" ? <PostCard key={`${item.post._id}-${item.post.pinned ? 1 : 0}`} post={item.post} onDeleted={load} onPinned={load} /> : null))}
      <Pagination page={data.meta.page} pages={data.meta.totalPages} onChange={setPage} />
    </div>
  );
}
