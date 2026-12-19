"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { artistOf, type Listing, type Page, thumbOf } from "@/lib/listing";
import { type ShowSummary, showDates } from "@/lib/show";

type Shows = { onView: ShowSummary[]; upcoming: ShowSummary[] };

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/terms", label: "Terms" },
  { href: "/credits", label: "Image credits" },
  { href: "/contact", label: "Contact" },
];

export function FeedShow() {
  const [show, setShow] = useState<ShowSummary | null>(null);
  useEffect(() => {
    let alive = true;
    apiFetch<Shows>("/shows")
      .then((data) => alive && setShow(data.onView[0] ?? data.upcoming[0] ?? null))
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, []);
  if (!show) return null;
  const cover = show.cover?.thumb ?? show.cover?.url;
  return (
    <Link href={`/shows/${show.slug}`} className="group flex flex-col border bg-card">
      {cover && (
        <span className="relative block aspect-[16/9] overflow-hidden bg-mat">
          <Image src={cover} alt="" fill sizes="300px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        </span>
      )}
      <span className="flex flex-col gap-1 p-5">
        <span className="eyebrow text-xs font-semibold text-muted-foreground">{show.state === "on-view" ? "On view now" : "Coming soon"}</span>
        <span className="font-display text-2xl leading-tight group-hover:underline">{show.title}</span>
        <span className="text-xs text-muted-foreground">
          {showDates(show)} · {show.count} works
        </span>
      </span>
    </Link>
  );
}

export function JustAdded() {
  const [works, setWorks] = useState<Listing[] | null>(null);
  useEffect(() => {
    let alive = true;
    apiFetch<Page<Listing>>("/listings?sort=newest&limit=6")
      .then((page) => alive && setWorks(page.items))
      .catch(() => alive && setWorks([]));
    return () => {
      alive = false;
    };
  }, []);
  if (!works?.length) return null;
  return (
    <section className="flex flex-col gap-3 border bg-card p-5">
      <h2 className="flex items-center justify-between font-sans text-[15px] font-semibold">
        Just added
        <Link href="/listings?sort=newest" className="text-xs font-semibold text-primary hover:underline">
          See all
        </Link>
      </h2>
      <ul className="grid grid-cols-3 gap-2">
        {works.map((work) => (
          <li key={work._id}>
            <Link href={`/listings/${work._id}`} title={`${work.title}, ${artistOf(work)}`} className="relative block aspect-square overflow-hidden bg-mat">
              <Image src={thumbOf(work.images[0])} alt={`${work.title}, ${artistOf(work)}`} fill sizes="90px" className="object-cover transition-transform duration-500 hover:scale-105" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FeedLinks() {
  return (
    <nav aria-label="More about Khayal" className="flex flex-wrap gap-x-3 gap-y-1 px-1 text-xs text-muted-foreground">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="hover:text-foreground">
          {link.label}
        </Link>
      ))}
      <span>© {new Date().getFullYear()} Khayal</span>
    </nav>
  );
}
