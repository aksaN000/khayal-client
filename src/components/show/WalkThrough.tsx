"use client";

import { ArrowLeft, ArrowRight, Footprints, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { artistOf, availabilityLabel, taka } from "@/lib/listing";
import type { ShowWork } from "@/lib/show";
import { cn } from "@/lib/utils";

export default function WalkThrough({ works, title }: { works: ShowWork[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const start = useRef<number | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const go = useCallback((step: number) => setIndex((current) => (current === null ? current : Math.min(works.length - 1, Math.max(0, current + step)))), [works.length]);

  useEffect(() => {
    if (!open) return;
    // focus moves into the walk-through, Tab stays inside it, and closing returns focus to the button that opened it
    const opener = trigger.current;
    dialog.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "Escape") setIndex(null);
      if (event.key === "Tab" && dialog.current) {
        const items = [...dialog.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [open, go]);

  if (works.length === 0) return null;
  const work = index === null ? null : works[index];

  return (
    <>
      <button ref={trigger} type="button" onClick={() => setIndex(0)} className="flex h-12 w-fit items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90">
        <Footprints className="size-4" aria-hidden /> Walk through
      </button>
      {work && index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          ref={dialog}
          aria-label={`${title}, work ${index + 1} of ${works.length}`}
          // pan-y keeps a sideways swipe for moving between works instead of letting the browser take it
          className="fixed inset-0 z-50 flex touch-pan-y flex-col bg-[#14110f] text-white"
          onPointerDown={(event) => (start.current = event.clientX)}
          onPointerUp={(event) => {
            if (start.current === null) return;
            const moved = event.clientX - start.current;
            if (Math.abs(moved) > 60) go(moved < 0 ? 1 : -1);
            start.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 text-sm text-white/70">
            <span className="truncate">{title}</span>
            <span className="tabular-nums" aria-hidden>
              {index + 1} / {works.length}
            </span>
            {/* says each new work out loud, since moving on only changes the picture */}
            <span className="sr-only" aria-live="polite">
              {`Work ${index + 1} of ${works.length}: ${work.title}`}
            </span>
            <button type="button" onClick={() => setIndex(null)} aria-label="Leave the walk-through" className="flex size-10 items-center justify-center rounded-full hover:bg-white/10">
              <X className="size-5" />
            </button>
          </div>
          <div className="h-0.5 bg-white/10">
            <div className="h-full bg-white/60 transition-[width] duration-300" style={{ width: `${((index + 1) / works.length) * 100}%` }} />
          </div>
          <div className="relative flex-1">
            <Image key={work._id} src={work.images[0].url} alt={work.images[0].alt ?? work.title} fill sizes="100vw" priority className="object-contain p-4 sm:p-10" />
            {index + 1 < works.length && <link rel="preload" as="image" href={works[index + 1].images[0].url} />}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-6 sm:px-10">
            <div className="min-w-0">
              <p className="font-display text-2xl italic sm:text-3xl">{work.title}</p>
              <p className="text-sm text-white/70">
                After {artistOf(work)} · {work.seller.businessName ?? work.seller.name} · {work.status === "sold" ? availabilityLabel(work) : taka(work.price)}
              </p>
              {work.original?.note && <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-white/80">{work.original.note.text}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous work" className={cn("flex size-11 items-center justify-center rounded-full border border-white/25 hover:bg-white/10 disabled:opacity-30")}>
                <ArrowLeft className="size-5" />
              </button>
              <button type="button" onClick={() => go(1)} disabled={index === works.length - 1} aria-label="Next work" className="flex size-11 items-center justify-center rounded-full border border-white/25 hover:bg-white/10 disabled:opacity-30">
                <ArrowRight className="size-5" />
              </button>
              <Link href={`/listings/${work._id}`} className="ml-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#14110f]">
                View work
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
