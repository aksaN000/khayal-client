"use client";

import { Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { FeedItem, Post } from "@/lib/community";
import { askRubai } from "@/lib/rubai";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import FollowButton from "./FollowButton";
import PostCard, { Face, WorkFeedCard } from "./PostCard";
import ShareComposer from "./ShareComposer";
import { useLoginGate } from "./useLoginGate";

type Person = { _id: string; name: string; image: string | null; businessName: string | null; city?: string | null; followerCount?: number; works?: number };
type FeedPage = { items: FeedItem[]; nextBefore?: string | null; nextPage?: number | null; followingCount?: number };

export default function FeedView() {
  const router = useRouter();
  const { session, requireLogin } = useLoginGate();
  const user = session?.user as { id: string; name: string; image?: string | null; role?: string; sellerStatus?: string } | undefined;
  const isArtist = user?.role === "seller" && user.sellerStatus === "approved";
  const [tab, setTab] = useState<"following" | "discover" | null>(null);
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [cursor, setCursor] = useState<{ before?: string | null; page?: number | null }>({});
  const [loadingMore, setLoadingMore] = useState(false);
  const [following, setFollowing] = useState<Person[]>([]);
  const [suggested, setSuggested] = useState<Person[]>([]);
  const [composer, setComposer] = useState(false);
  const [ask, setAsk] = useState("");

  const activeTab = tab ?? (user ? "following" : "discover");

  const fetchPage = useCallback(
    async (which: "following" | "discover", next?: { before?: string | null; page?: number | null }) => {
      const params = new URLSearchParams({ tab: which, limit: "8" });
      if (next?.before) params.set("before", next.before);
      if (next?.page) params.set("page", String(next.page));
      const path = `/posts/feed?${params}`;
      return user ? authedFetch<FeedPage>(path) : apiFetch<FeedPage>(path);
    },
    [user],
  );

  useEffect(() => {
    let active = true;
    fetchPage(activeTab)
      .then((page) => {
        if (!active) return;
        if (activeTab === "following" && page.followingCount === 0 && page.items.length === 0 && tab === null) {
          setTab("discover");
          return;
        }
        setItems(page.items);
        setCursor({ before: page.nextBefore ?? null, page: page.nextPage ?? null });
      })
      .catch(() => active && setItems([]));
    return () => {
      active = false;
    };
  }, [activeTab, fetchPage, tab]);

  useEffect(() => {
    let active = true;
    (user ? authedFetch<Person[]>("/follows/suggestions") : apiFetch<Person[]>("/follows/suggestions")).then((rows) => active && setSuggested(rows)).catch(() => null);
    if (user) authedFetch<{ people: Person[] }>("/follows/mine").then((data) => active && setFollowing(data.people)).catch(() => null);
    return () => {
      active = false;
    };
  }, [user]);

  const more = async () => {
    setLoadingMore(true);
    try {
      const page = await fetchPage(activeTab, cursor);
      setItems((current) => [...(current ?? []), ...page.items]);
      setCursor({ before: page.nextBefore ?? null, page: page.nextPage ?? null });
    } finally {
      setLoadingMore(false);
    }
  };

  const switchTab = (next: "following" | "discover") => {
    if (next === "following" && !requireLogin()) return;
    setItems(null);
    setTab(next);
  };

  const hasMore = activeTab === "following" ? Boolean(cursor.before) : Boolean(cursor.page);

  return (
    <div className="mx-auto grid max-w-[1120px] gap-12 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-[minmax(0,680px)_300px]">
      <main className="flex min-w-0 flex-col gap-8">
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            {user ? (
              <Face name={user.name} image={user.image ?? null} />
            ) : (
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-soft text-muted-foreground">
                <UserRound className="size-5" aria-hidden />
              </span>
            )}
            <button
              type="button"
              onClick={() => requireLogin() && setComposer(true)}
              className="h-12 flex-1 rounded-full border bg-card px-5 text-left text-[15px] text-muted-foreground transition-colors hover:border-foreground/30"
            >
              Share your work, a sketch, or what moved you today
            </button>
            <button type="button" onClick={() => requireLogin() && setComposer(true)} className="h-12 rounded-full bg-primary px-6 font-semibold text-primary-foreground">
              Share
            </button>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Anyone can share. Verified artists can also{" "}
            <Link href={isArtist ? "/dashboard/seller/listings/create" : "/dashboard/user/become-seller"} className="text-foreground underline underline-offset-4">
              {isArtist ? "list a work for sale" : "apply to offer their work"}
            </Link>
            .
          </p>
        </section>

        {following.length > 0 && (
          <section aria-label="People you follow" className="-mx-1 flex gap-5 overflow-x-auto px-1 pb-1">
            {following.map((person) => (
              <Link key={person._id} href={person.businessName ? `/artists/${person._id}` : `/people/${person._id}`} className="flex w-[72px] shrink-0 flex-col items-center gap-2 text-center text-xs text-muted-foreground hover:text-foreground">
                <Face name={person.businessName ?? person.name} image={person.image} size={64} />
                <span className="line-clamp-2">{person.businessName ?? person.name}</span>
              </Link>
            ))}
          </section>
        )}

        <div className="flex gap-7 border-b text-[15px]" role="tablist" aria-label="Feed">
          {(["following", "discover"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={activeTab === value}
              onClick={() => switchTab(value)}
              className={cn("-mb-px border-b-2 py-2.5 capitalize", activeTab === value ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
            >
              {value}
            </button>
          ))}
        </div>

        {items === null ? (
          <div className="flex flex-col gap-6">
            {[0, 1].map((i) => (
              <div key={i} className="h-96 animate-pulse bg-soft" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 bg-mat p-10 text-center">
            <p className="font-display text-2xl">{activeTab === "following" ? "Your feed is quiet" : "Nothing shared yet"}</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {activeTab === "following" ? "Follow a few artists and their new posts and works will gather here." : "Be the first to share something."}
            </p>
            {activeTab === "following" && (
              <button type="button" onClick={() => switchTab("discover")} className="rounded-full border px-5 py-2 text-sm font-semibold hover:bg-soft">
                Discover artists
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-9">
            {items.map((item) =>
              item.type === "post" ? (
                <PostCard key={`p-${item.post._id}`} post={item.post} onDeleted={() => setItems((current) => (current ?? []).filter((row) => row.type !== "post" || row.post._id !== item.post._id))} />
              ) : (
                <WorkFeedCard key={`w-${item.work._id}`} work={item.work} />
              ),
            )}
            {hasMore && (
              <button type="button" onClick={more} disabled={loadingMore} className="mx-auto rounded-full border px-6 py-2.5 text-sm font-semibold hover:bg-soft disabled:opacity-50">
                {loadingMore ? "Loading..." : "Show more"}
              </button>
            )}
          </div>
        )}
      </main>

      <aside className="hidden flex-col gap-6 lg:flex">
        <section className="flex flex-col gap-3 border bg-card p-6">
          <span className="eyebrow flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" aria-hidden /> Ask Rubai
          </span>
          <p className="font-display text-2xl leading-tight">Looking for something for your wall?</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!ask.trim()) return;
              askRubai(ask);
              router.push("/rubai");
            }}
          >
            <input
              value={ask}
              onChange={(event) => setAsk(event.target.value.slice(0, 600))}
              placeholder="Calm blues for a bedroom, under ৳15,000"
              aria-label="Ask Rubai"
              className="h-11 w-full rounded-full border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </form>
          <Link href="/rubai" className="w-fit border-b text-sm">
            Open Rubai
          </Link>
        </section>

        {suggested.length > 0 && (
          <section className="flex flex-col gap-4 border bg-card p-6">
            <h2 className="font-sans text-[15px] font-semibold">Artists you may like</h2>
            {suggested.map((person) => (
              <div key={person._id} className="flex items-center gap-3">
                <Link href={`/artists/${person._id}`}>
                  <Face name={person.businessName ?? person.name} image={person.image} size={40} />
                </Link>
                <Link href={`/artists/${person._id}`} className="min-w-0 flex-1 text-xs text-muted-foreground">
                  <span className="block truncate text-sm font-semibold text-foreground">{person.businessName ?? person.name}</span>
                  {[person.city, person.works ? `${person.works} works` : null].filter(Boolean).join(" · ")}
                </Link>
                <FollowButton userId={person._id} following={false} size="sm" onChange={(now) => now && setSuggested((list) => list.filter((p) => p._id !== person._id))} />
              </div>
            ))}
          </section>
        )}

        <blockquote className="border p-6">
          <p className="font-display text-[21px] italic leading-snug">&ldquo;Every beauty is loved by the one who perceives beauty.&rdquo;</p>
          <footer className="mt-3 text-[13px] text-muted-foreground">al-Ghazali, Ihya&rsquo; &lsquo;Ulum al-Din · translated from the Arabic</footer>
        </blockquote>
      </aside>

      <ShareComposer open={composer} onOpenChange={setComposer} isArtist={isArtist} onPosted={(post: Post) => setItems((current) => [{ type: "post", at: post.createdAt, post }, ...(current ?? [])])} />
    </div>
  );
}
