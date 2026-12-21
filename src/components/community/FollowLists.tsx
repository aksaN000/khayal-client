"use client";

import { BadgeCheck, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ApiError } from "@/lib/api";
import { type PersonCard, personLabel } from "@/lib/community";
import { useFollowerCount, useMyFollowingCount } from "@/lib/live-state";
import { viewerFetch } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import FollowButton from "./FollowButton";
import { Face } from "./PostCard";
import { useLoginGate } from "./useLoginGate";

type Kind = "followers" | "following";
type ListPage = { items: PersonCard[]; meta: { page: number; totalPages: number; total: number }; private: boolean };
type Props = {
  userId: string;
  name: string;
  followers: number;
  following: number;
  followersPublic: boolean;
  followingPublic: boolean;
  isYou: boolean;
  variant?: "text" | "stats";
};

export default function FollowLists({ userId, name, followers, following, followersPublic, followingPublic, isYou, variant = "text" }: Props) {
  const [open, setOpen] = useState<Kind | null>(null);
  const liveFollowers = useFollowerCount(userId, followers);
  const myFollowing = useMyFollowingCount(following);
  const counts = { followers: liveFollowers, following: isYou ? myFollowing : following };
  const hidden = (kind: Kind) => !isYou && (kind === "followers" ? !followersPublic : !followingPublic);

  const trigger = (kind: Kind) => {
    const label = kind === "followers" ? (counts.followers === 1 ? "follower" : "followers") : "following";
    return variant === "stats" ? (
      <button key={kind} type="button" onClick={() => setOpen(kind)} className="text-left hover:opacity-80">
        <span className="block text-sm capitalize text-muted-foreground">{label}</span>
        <span className="flex items-center gap-1.5 font-display text-3xl">
          {counts[kind]}
          {hidden(kind) && <Lock className="size-3.5 text-muted-foreground" aria-label="Private list" />}
        </span>
      </button>
    ) : (
      <button key={kind} type="button" onClick={() => setOpen(kind)} className="flex items-center gap-1 hover:text-foreground hover:underline underline-offset-4">
        <b className="font-semibold text-foreground">{counts[kind]}</b> {label}
        {hidden(kind) && <Lock className="size-3 text-muted-foreground" aria-label="Private list" />}
      </button>
    );
  };

  return (
    <>
      {variant === "stats" ? (
        <>
          {trigger("followers")}
          {trigger("following")}
        </>
      ) : (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {trigger("followers")}
          {trigger("following")}
        </p>
      )}
      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent className="max-h-[85vh] grid-cols-1 overflow-hidden sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{name}</DialogTitle>
            <DialogDescription className="sr-only">People connected to {name}</DialogDescription>
          </DialogHeader>
          <div className="flex gap-6 border-b text-[15px]" role="tablist">
            {(["followers", "following"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={open === kind}
                onClick={() => setOpen(kind)}
                className={cn("-mb-px border-b-2 pb-2 capitalize", open === kind ? "border-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
              >
                {counts[kind]} {kind}
              </button>
            ))}
          </div>
          {open && <PeopleList key={open} userId={userId} kind={open} name={name} isYou={isYou} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function PeopleList({ userId, kind, name, isYou }: { userId: string; kind: Kind; name: string; isYou: boolean }) {
  const { session } = useLoginGate();
  const [pages, setPages] = useState<ListPage[]>([]);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    const path = `/follows/${userId}/${kind}?page=${page}`;
    viewerFetch<ListPage>(path, Boolean(session))
      .then((data) => active && setPages((current) => [...current.filter((p) => p.meta.page !== data.meta.page), data]))
      .catch((e) => active && setError({ status: e instanceof ApiError ? e.status : 500, message: (e as Error).message }));
    return () => {
      active = false;
    };
  }, [userId, kind, page, session]);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
        <Lock className="size-6" aria-hidden />
        {error.status === 403 ? `${name} keeps this list private.` : error.message}
      </div>
    );
  }
  if (pages.length === 0) return <div className="h-40 animate-pulse bg-soft" />;
  const people = pages.flatMap((p) => p.items);
  const last = pages.at(-1)!;

  return (
    <div className="-mx-2 flex max-h-[55vh] flex-col overflow-y-auto px-2">
      {isYou && last.private && (
        <p className="mb-2 flex items-center gap-2 rounded-lg bg-soft px-3 py-2 text-xs text-muted-foreground">
          <Lock className="size-3.5" aria-hidden /> Only you can see this list. Change it in your profile settings.
        </p>
      )}
      {people.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{kind === "followers" ? "No followers yet." : "Not following anyone yet."}</p>
      ) : (
        people.map((person) => <PersonRow key={person._id} person={person} />)
      )}
      {last.meta.page < last.meta.totalPages && (
        <button type="button" onClick={() => setPage(last.meta.page + 1)} className="mx-auto my-3 rounded-full border px-5 py-2 text-sm font-semibold hover:bg-soft">
          Show more
        </button>
      )}
    </div>
  );
}

export function PersonRow({ person, action }: { person: PersonCard; action?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b py-3 last:border-0">
      <Link href={`/people/${person._id}`} tabIndex={-1} aria-hidden>
        <Face name={person.name} image={person.image} size={44} />
      </Link>
      <Link href={`/people/${person._id}`} className="min-w-0 flex-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
          <span className="truncate">{person.name}</span>
          {person.isArtist && <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-label="Verified artist" />}
          {person.isYou && <span className="font-normal text-muted-foreground">(you)</span>}
        </span>
        <span className="block truncate">{[personLabel(person), person.city].filter(Boolean).join(" · ")}</span>
      </Link>
      {action ?? (!person.isYou && <FollowButton userId={person._id} following={person.following} size="sm" name={person.businessName ?? person.name} />)}
    </div>
  );
}
