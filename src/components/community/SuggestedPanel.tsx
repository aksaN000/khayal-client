"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, ChevronDown, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import FollowButton from "./FollowButton";
import { Face } from "./PostCard";

export type Suggestion = { _id: string; name: string; image: string | null; businessName: string | null; verified: boolean; reason: string };

export default function SuggestedPanel({ people }: { people: Suggestion[] }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  if (people.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={cn("flex h-11 w-fit items-center gap-2.5 rounded-full border pl-1.5 pr-4 text-sm", open ? "border-foreground/40 bg-soft" : "bg-card hover:border-foreground/30")}
      >
        <span className="flex">
          {people.slice(0, 3).map((person, i) => (
            <span key={person._id} className={cn("rounded-full ring-2 ring-background", i > 0 && "-ml-2.5")}>
              <Face name={person.businessName ?? person.name} image={person.image} size={30} />
            </span>
          ))}
        </span>
        <Sparkles className="size-4 text-primary" aria-hidden />
        <span className="font-semibold">Suggested for you</span>
        <span className="text-muted-foreground">{people.length}</span>
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.section
            aria-label="Suggested for you"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="pb-3 text-xs text-muted-foreground">Picked from the works you save, buy and appreciate, and the people you follow. You can turn this off in Settings.</p>
            <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2">
              {people.map((person) => {
                const link = person.businessName ? `/artists/${person._id}` : `/people/${person._id}`;
                return (
                  <article key={person._id} className="flex w-48 shrink-0 flex-col items-center gap-3 border bg-card p-5 text-center">
                    <Link href={link} tabIndex={-1} aria-hidden>
                      <Face name={person.businessName ?? person.name} image={person.image} size={64} />
                    </Link>
                    <Link href={link} className="min-w-0 max-w-full">
                      <span className="flex items-center justify-center gap-1 font-semibold">
                        <span className="truncate">{person.businessName ?? person.name}</span>
                        {person.verified && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified" />}
                      </span>
                      <span className="mt-1 line-clamp-2 block text-xs text-muted-foreground">{person.reason}</span>
                    </Link>
                    <div className="mt-auto">
                      <FollowButton userId={person._id} following={false} size="sm" name={person.businessName ?? person.name} />
                    </div>
                  </article>
                );
              })}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
