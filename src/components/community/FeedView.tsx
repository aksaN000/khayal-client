"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  ChevronDown,
  PanelRightClose,
  PanelRightOpen,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { apiFetch } from "@/lib/api";
import {
  BUILT_IN_KINDS,
  type FeedItem,
  kindName,
  POST_KIND_LABEL,
  type Post,
  type PostKind,
} from "@/lib/community";
import { useLiveVersion } from "@/lib/live-state";
import { canIn, useMyStudios } from "@/lib/studio";
import { authedFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { FeedLinks, FeedShow, JustAdded } from "./FeedExtras";
import FollowButton from "./FollowButton";
import PostCard, { Face, WorkFeedCard } from "./PostCard";
import ShareComposer from "./ShareComposer";
import { useKindSuggestions } from "./useKindSuggestions";
import { useLoginGate } from "./useLoginGate";

type Person = {
  _id: string;
  name: string;
  image: string | null;
  businessName: string | null;
  city?: string | null;
  followerCount?: number;
  works?: number;
  verified?: boolean;
  reason?: string;
};
export type FeedPage = {
  items: FeedItem[];
  nextBefore?: string | null;
  nextPage?: number | null;
  followingCount?: number;
  personal?: boolean;
};

const RAIL_KEY = "khayal-feed-panel";
const railListeners = new Set<() => void>();

function useRailHidden() {
  return useSyncExternalStore(
    (listener) => {
      railListeners.add(listener);
      return () => railListeners.delete(listener);
    },
    () => localStorage.getItem(RAIL_KEY) === "hidden",
    () => false,
  );
}

function setRailHidden(hidden: boolean) {
  localStorage.setItem(RAIL_KEY, hidden ? "hidden" : "shown");
  for (const listener of railListeners) listener();
}

// first: the opening page of Discover, rendered on the server for signed-out visitors so its images load at once
export default function FeedView({ first = null }: { first?: FeedPage | null }) {
  const [kind, setKind] = useState<PostKind | null>(null);
  const [custom, setCustom] = useState<string | null>(null);
  const [from, setFrom] = useState<"artist" | "studio" | null>(null);
  const [panel, setPanel] = useState<"people" | "filters" | null>(null);
  const reduce = useReducedMotion();
  const railHidden = useRailHidden();
  const { session, requireLogin } = useLoginGate();
  const followVersion = useLiveVersion();
  const user = session?.user as
    | {
        id: string;
        name: string;
        image?: string | null;
        role?: string;
        sellerStatus?: string | null;
        businessName?: string | null;
        makesArt?: boolean | null;
        artistVerified?: boolean | null;
      }
    | undefined;
  const isArtist = user?.role === "seller" && user.sellerStatus === "approved";
  const postsForStudio = (useMyStudios(Boolean(user)) ?? []).some((studio) =>
    canIn(studio, "posts"),
  );
  const canPost = Boolean(
    user &&
    (user.role === "seller" ||
      user.sellerStatus ||
      user.makesArt ||
      postsForStudio),
  );
  const [tab, setTab] = useState<"following" | "discover" | null>(null);
  const [items, setItems] = useState<FeedItem[] | null>(first?.items ?? null);
  const [cursor, setCursor] = useState<{
    before?: string | null;
    page?: number | null;
  }>(first ? { before: first.nextBefore ?? null, page: first.nextPage ?? null } : {});
  const firstShown = useRef(Boolean(first));
  const [loadingMore, setLoadingMore] = useState(false);
  const [following, setFollowing] = useState<Person[]>([]);
  const [suggested, setSuggested] = useState<Person[]>([]);
  const [composer, setComposer] = useState(false);
  const [personal, setPersonal] = useState(false);

  const activeTab = tab ?? (user ? "following" : "discover");

  const fetchPage = useCallback(
    async (
      which: "following" | "discover",
      next?: { before?: string | null; page?: number | null },
    ) => {
      const params = new URLSearchParams({ tab: which, limit: "8" });
      if (kind) params.set("kind", kind);
      if (kind === "other" && custom) params.set("custom", custom);
      if (from) params.set("from", from);
      if (next?.before) params.set("before", next.before);
      if (next?.page) params.set("page", String(next.page));
      const path = `/posts/feed?${params}`;
      return user ? authedFetch<FeedPage>(path) : apiFetch<FeedPage>(path);
    },
    [user, kind, custom, from],
  );

  useEffect(() => {
    // the server already sent this exact page
    if (firstShown.current && activeTab === "discover" && !user && !kind && !from) {
      firstShown.current = false;
      return;
    }
    firstShown.current = false;
    let active = true;
    fetchPage(activeTab)
      .then((page) => {
        if (!active) return;
        if (
          activeTab === "following" &&
          page.followingCount === 0 &&
          page.items.length === 0 &&
          tab === null &&
          !kind &&
          !from
        ) {
          setTab("discover");
          return;
        }
        setItems(page.items);
        setPersonal(Boolean(page.personal));
        setCursor({
          before: page.nextBefore ?? null,
          page: page.nextPage ?? null,
        });
      })
      .catch(() => active && setItems([]));
    return () => {
      active = false;
    };
  }, [activeTab, fetchPage, tab, kind, custom, from, user]);

  useEffect(() => {
    let active = true;
    (user
      ? authedFetch<Person[]>("/follows/suggestions")
      : apiFetch<Person[]>("/follows/suggestions")
    )
      .then((rows) => active && setSuggested(rows))
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [user, followVersion]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    authedFetch<{ people: Person[] }>("/follows/mine")
      .then((data) => active && setFollowing(data.people))
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [user, followVersion]);

  const more = async () => {
    setLoadingMore(true);
    try {
      const page = await fetchPage(activeTab, cursor);
      setItems((current) => [...(current ?? []), ...page.items]);
      setCursor({
        before: page.nextBefore ?? null,
        page: page.nextPage ?? null,
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const switchTab = (next: "following" | "discover") => {
    if (next === "following" && !requireLogin()) return;
    setItems(null);
    setTab(next);
  };

  const activeCount = [from, kind].filter(Boolean).length;
  const hasMore =
    activeTab === "following" ? Boolean(cursor.before) : Boolean(cursor.page);

  return (
    <div className="mx-auto flex max-w-[1120px] justify-center gap-12 2xl:max-w-[1320px] px-5 pb-24 pt-10 sm:px-8">
      <main
        className={cn(
          "flex w-full min-w-0 flex-col gap-8 transition-[max-width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          railHidden ? "lg:max-w-[860px] 2xl:max-w-[960px]" : "lg:max-w-[680px] 2xl:max-w-[740px]",
        )}
      >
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
              className="h-12 min-w-0 flex-1 truncate rounded-full border bg-card px-5 text-left text-[15px] text-muted-foreground transition-colors hover:border-foreground/30"
            >
              <span className="sm:hidden">Share something</span>
              <span className="hidden sm:inline">
                Share your work, a sketch, or what moved you today
              </span>
            </button>
            <button
              type="button"
              onClick={() => requireLogin() && setComposer(true)}
              className="h-12 rounded-full bg-primary px-6 font-semibold text-primary-foreground"
            >
              Share
            </button>
          </div>
        </section>

        <div className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-3 border-b">
            <div
              className="flex gap-7 text-[15px]"
              role="tablist"
              aria-label="Feed"
            >
              {(["following", "discover"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === value}
                  onClick={() => switchTab(value)}
                  className={cn(
                    "-mb-px border-b-2 py-2.5 capitalize",
                    activeTab === value
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pb-2">
              {following.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPanel(panel === "people" ? null : "people")}
                  aria-expanded={panel === "people"}
                  aria-label={`People you follow (${following.length})`}
                  title="People you follow"
                  className={cn(
                    "flex h-9 items-center gap-1.5 rounded-full border pl-1.5 pr-2.5",
                    panel === "people"
                      ? "border-foreground/40 bg-soft"
                      : "hover:border-foreground/30",
                  )}
                >
                  <span className="flex">
                    {following.slice(0, 3).map((person, i) => (
                      <span
                        key={person._id}
                        className={cn(
                          "rounded-full ring-2 ring-background",
                          i > 0 && "-ml-2",
                        )}
                      >
                        <Face
                          name={person.businessName ?? person.name}
                          image={person.image}
                          size={26}
                        />
                      </span>
                    ))}
                  </span>
                  <span className="text-xs font-semibold tabular-nums">
                    {following.length}
                    <span className="hidden font-normal text-muted-foreground sm:inline">
                      {" "}
                      following
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-3.5 text-muted-foreground transition-transform",
                      panel === "people" && "rotate-180",
                    )}
                    aria-hidden
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => setPanel(panel === "filters" ? null : "filters")}
                aria-expanded={panel === "filters"}
                aria-label={activeCount > 0 ? `Filters, ${activeCount} on` : "Filters"}
                className={cn(
                  "flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm",
                  panel === "filters"
                    ? "border-foreground/40 bg-soft"
                    : "hover:border-foreground/30",
                )}
              >
                <SlidersHorizontal className="size-4" aria-hidden />
                <span className="hidden sm:inline">Filters</span>
                {activeCount > 0 && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                    {activeCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {panel && (
              <motion.div
                key={panel}
                initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={
                  reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }
                }
                exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="overflow-hidden"
              >
                {panel === "people" ? (
                  <section
                    aria-label="People you follow"
                    className="flex flex-col gap-2 py-2"
                  >
                    <p className="flex items-center justify-between text-xs text-muted-foreground">
                      People you follow. Tap one to open their page.
                      <Link
                        href="/artists"
                        className="font-semibold text-primary hover:underline"
                      >
                        Find more
                      </Link>
                    </p>
                    <div className="-mx-1 flex gap-5 overflow-x-auto px-1">
                      {following.map((person) => (
                        <Link
                          key={person._id}
                          href={
                            person.businessName
                              ? `/artists/${person._id}`
                              : `/people/${person._id}`
                          }
                          className="flex w-[68px] shrink-0 flex-col items-center gap-2 text-center text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Face
                            name={person.businessName ?? person.name}
                            image={person.image}
                            size={56}
                          />
                          <span className="line-clamp-2">
                            {person.businessName ?? person.name}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </section>
                ) : (
                  <section
                    aria-label="Filters"
                    className="flex flex-col gap-4 rounded-2xl border bg-card p-4"
                  >
                    <ChipGroup
                      label="From"
                      value={from}
                      options={[
                        [null, "Everyone"],
                        ["artist", "Artists"],
                        ["studio", "Studios"],
                      ]}
                      onChange={(value) => {
                        setItems(null);
                        setFrom(value);
                      }}
                    />
                    <ChipGroup
                      label="Kind"
                      value={kind}
                      options={[
                        [null, "Everything"],
                        ...([...BUILT_IN_KINDS, "other"] as PostKind[]).map(
                          (value) => [value, POST_KIND_LABEL[value]] as const,
                        ),
                      ]}
                      onChange={(value) => {
                        setItems(null);
                        setKind(value);
                        setCustom(null);
                      }}
                    />
                    {kind === "other" && (
                      <OtherKinds
                        value={custom}
                        onChange={(value) => {
                          setItems(null);
                          setCustom(value);
                        }}
                      />
                    )}
                  </section>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {activeCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="text-muted-foreground">Showing</span>
              {from && (
                <Pill
                  label={from === "studio" ? "Studios" : "Artists"}
                  onClear={() => {
                    setItems(null);
                    setFrom(null);
                  }}
                />
              )}
              {kind && (
                <Pill
                  label={
                    kind === "other" && custom
                      ? kindName(custom)
                      : POST_KIND_LABEL[kind]
                  }
                  onClear={() => {
                    setItems(null);
                    setKind(null);
                    setCustom(null);
                  }}
                />
              )}
              {activeCount > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setItems(null);
                    setFrom(null);
                    setKind(null);
                    setCustom(null);
                  }}
                  className="font-semibold text-primary hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
          {activeTab === "discover" && personal && items && (
            <p className="text-xs text-muted-foreground">
              Ordered by what you appreciate and save.{" "}
              <Link
                href={
                  user?.role === "seller"
                    ? "/dashboard/seller/settings#privacy"
                    : "/dashboard/user/settings#privacy"
                }
                className="underline-offset-4 hover:underline"
              >
                Change this in Settings
              </Link>
            </p>
          )}
        </div>

        {items === null ? (
          <div className="flex flex-col gap-6">
            {[0, 1].map((i) => (
              <div key={i} className="h-96 animate-pulse bg-soft" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 bg-mat p-10 text-center">
            <p className="font-display text-2xl">
              {activeTab === "following"
                ? "Your feed is quiet"
                : "Nothing shared yet"}
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {activeTab === "following"
                ? "Follow a few artists and their new posts and works will gather here."
                : "Be the first to share something."}
            </p>
            {activeTab === "following" && (
              <button
                type="button"
                onClick={() => switchTab("discover")}
                className="rounded-full border px-5 py-2 text-sm font-semibold hover:bg-soft"
              >
                Discover artists
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-9">
            {items.map((item, index) =>
              item.type === "post" ? (
                <div key={`p-${item.post._id}`} className="flex flex-col gap-2">
                  {item.reason && (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Sparkles className="size-3.5 text-primary" aria-hidden />{" "}
                      {item.reason}
                    </p>
                  )}
                  <PostCard
                    post={item.post}
                    eager={index === 0}
                    onDeleted={() =>
                      setItems((current) =>
                        (current ?? []).filter(
                          (row) =>
                            row.type !== "post" ||
                            row.post._id !== item.post._id,
                        ),
                      )
                    }
                  />
                </div>
              ) : (
                <WorkFeedCard key={`w-${item.work._id}`} work={item.work} />
              ),
            )}
            {hasMore && (
              <button
                type="button"
                onClick={more}
                disabled={loadingMore}
                className="mx-auto rounded-full border px-6 py-2.5 text-sm font-semibold hover:bg-soft disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Show more"}
              </button>
            )}
          </div>
        )}
      </main>

      <AnimatePresence initial={false}>
        {!railHidden && (
          <motion.aside
            key="rail"
            initial={
              reduce
                ? false
                : { opacity: 0, x: 48, width: 0, filter: "blur(8px)" }
            }
            animate={{ opacity: 1, x: 0, width: 300, filter: "blur(0px)" }}
            exit={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, x: 48, width: 0, filter: "blur(8px)" }
            }
            transition={{
              duration: reduce ? 0 : 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="hidden shrink-0 flex-col gap-5 lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100svh-7rem)] lg:self-start lg:overflow-y-auto lg:overflow-x-hidden lg:pb-2 [scrollbar-width:none]"
          >
            <div className="flex w-[300px] flex-col gap-5">
              <button
                type="button"
                onClick={() => setRailHidden(true)}
                className="flex items-center gap-1.5 self-end rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-soft hover:text-foreground"
                aria-label="Hide the side panel"
              >
                <PanelRightClose className="size-3.5" aria-hidden /> Hide panel
              </button>
              <FeedShow />

              {suggested.length > 0 && (
                <section className="flex flex-col gap-4 border bg-card p-6">
                  <h2 className="flex items-center justify-between font-sans text-[15px] font-semibold">
                    {user ? "Suggested for you" : "Artists you may like"}
                    <Link
                      href="/artists"
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      See all
                    </Link>
                  </h2>
                  {suggested.map((person) => (
                    <div key={person._id} className="flex items-center gap-3">
                      <Link
                        href={
                          person.businessName
                            ? `/artists/${person._id}`
                            : `/people/${person._id}`
                        }
                        tabIndex={-1}
                        aria-hidden
                      >
                        <Face
                          name={person.businessName ?? person.name}
                          image={person.image}
                          size={40}
                        />
                      </Link>
                      <Link
                        href={
                          person.businessName
                            ? `/artists/${person._id}`
                            : `/people/${person._id}`
                        }
                        className="min-w-0 flex-1 text-xs text-muted-foreground"
                      >
                        <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                          <span className="truncate">
                            {person.businessName ?? person.name}
                          </span>
                          {person.verified && (
                            <BadgeCheck
                              className="size-3.5 shrink-0 text-primary"
                              aria-label="Verified"
                            />
                          )}
                        </span>
                        <span className="line-clamp-2">
                          {person.reason ??
                            [
                              person.works ? `${person.works} works` : "Artist",
                              person.city,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                        </span>
                      </Link>
                      <FollowButton
                        userId={person._id}
                        following={false}
                        size="sm"
                      />
                    </div>
                  ))}
                </section>
              )}

              <JustAdded />

              <blockquote className="border p-6">
                <p className="font-display text-[21px] italic leading-snug">
                  &ldquo;Every beauty is loved by the one who perceives
                  beauty.&rdquo;
                </p>
                <footer className="mt-3 text-[13px] text-muted-foreground">
                  al-Ghazali, Ihya&rsquo; &lsquo;Ulum al-Din · translated from
                  the Arabic
                </footer>
              </blockquote>
              <FeedLinks />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {railHidden && (
          <motion.button
            key="show-rail"
            type="button"
            initial={reduce ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.3 }}
            onClick={() => setRailHidden(false)}
            className="fixed right-4 top-1/2 z-30 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-md transition-colors hover:text-foreground lg:flex"
            aria-label="Show the side panel"
            title="Show the side panel"
          >
            <PanelRightOpen className="size-5" aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>

      <ShareComposer
        open={composer}
        onOpenChange={setComposer}
        isArtist={isArtist}
        verified={isArtist || Boolean(user?.artistVerified)}
        canPost={canPost}
        onPosted={(post: Post) =>
          setItems((current) => [
            { type: "post", at: post.createdAt, post },
            ...(current ?? []),
          ])
        }
      />
    </div>
  );
}

function Pill({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="flex items-center gap-1 rounded-full bg-soft py-1 pl-3 pr-1.5">
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Remove ${label}`}
        className="flex size-5 items-center justify-center rounded-full hover:bg-background"
      >
        <X className="size-3" aria-hidden />
      </button>
    </span>
  );
}

function ChipGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: readonly (readonly [T | null, string])[];
  onChange: (value: T | null) => void;
}) {
  return (
    <div className="flex flex-col gap-2" role="radiogroup" aria-label={label}>
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([option, text]) => (
          <button
            key={text}
            type="button"
            role="radio"
            aria-checked={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "rounded-full border px-3 py-1 text-[13px]",
              value === option
                ? "border-foreground bg-foreground text-background"
                : "text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function OtherKinds({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const [search, setSearch] = useState("");
  const options = useKindSuggestions(search);
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-soft/60 p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          aria-pressed={value === null}
          onClick={() => onChange(null)}
          className={cn(
            "rounded-full border px-3 py-1 text-[13px]",
            value === null
              ? "border-foreground bg-foreground text-background"
              : "bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          All other kinds
        </button>
        {value && !options.some((item) => item.label === value) && (
          <button
            type="button"
            aria-pressed
            className="rounded-full border border-foreground bg-foreground px-3 py-1 text-[13px] text-background"
          >
            {kindName(value)}
          </button>
        )}
        {options.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={value === item.label}
            onClick={() => onChange(value === item.label ? null : item.label)}
            className={cn(
              "rounded-full border px-3 py-1 text-[13px]",
              value === item.label
                ? "border-foreground bg-foreground text-background"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {kindName(item.label)} <span className="opacity-60">{item.n}</span>
          </button>
        ))}
      </div>
      <input
        value={search}
        onChange={(event) => setSearch(event.target.value.slice(0, 24))}
        placeholder="Find another kind"
        aria-label="Find another kind of post"
        className="h-9 w-full max-w-xs rounded-full border bg-card px-3.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {search.trim() && options.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No posts use that kind yet.
        </p>
      )}
    </div>
  );
}
