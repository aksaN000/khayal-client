"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { loadCatalog } from "@/lib/catalog";
import type { Category } from "@/lib/listing";
import { type ShowSummary, showDates } from "@/lib/show";
import { cn } from "@/lib/utils";

const WAYS = [
  { href: "/listings", title: "All art", text: "Every work offered on Khayal" },
  { href: "/listings?sort=newest", title: "New this week", text: "Just added by artists and studios" },
  { href: "/listings?kind=original", title: "Originals", text: "One of a kind, from the artist's hand" },
  { href: "/listings?kind=print", title: "Numbered prints", text: "Small signed editions" },
];

const eyebrow = "px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground";

export default function ArtMenu() {
  const pathname = usePathname();
  const [data, setData] = useState<{ categories: Category[]; show: ShowSummary | null } | null>(null);
  const active = ["/listings", "/categories"].some((href) => pathname === href || pathname.startsWith(`${href}/`));

  const load = () => {
    if (data) return;
    loadCatalog().then(({ categories, shows }) => setData({ categories: categories.slice(0, 8), show: shows.find((show) => show.state === "on-view") ?? shows.find((show) => show.state === "upcoming") ?? null }));
  };

  const cover = data?.show?.cover?.thumb ?? data?.show?.cover?.url;

  return (
    <DropdownMenu onOpenChange={(open) => open && load()}>
      <DropdownMenuTrigger
        onPointerEnter={load}
        className={cn("flex items-center gap-1 whitespace-nowrap border-b pb-0.5 text-[15px] outline-none transition-colors", active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
      >
        Art <ChevronDown className="size-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" sideOffset={14} className="w-[min(860px,calc(100vw-2rem))] p-0">
        <div className="grid gap-6 p-5 md:grid-cols-[0.95fr_1.45fr_0.9fr]">
          <div className="flex flex-col gap-1">
            <p className={eyebrow}>Browse</p>
            {WAYS.map((way) => (
              <DropdownMenuItem key={way.href} asChild className="flex-col items-start gap-0 rounded-lg px-2 py-2">
                <Link href={way.href}>
                  <span className="font-display text-lg leading-tight">{way.title}</span>
                  <span className="text-xs text-muted-foreground">{way.text}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </div>

          <div className="flex flex-col gap-1 md:border-x md:px-5">
            <p className={eyebrow}>Categories</p>
            <div className="grid grid-cols-2 gap-x-2">
              {(data?.categories ?? Array.from({ length: 8 }, () => null)).map((category, index) =>
                category ? (
                  <DropdownMenuItem key={category._id} asChild className="flex-col items-start gap-0 rounded-lg px-2 py-1.5">
                    <Link href={`/categories/${category.slug}`}>
                      <span className="text-sm">{category.name}</span>
                      <span className="text-[11px] text-muted-foreground">{category.availableCount ?? 0} works</span>
                    </Link>
                  </DropdownMenuItem>
                ) : (
                  <span key={index} className="mx-2 my-2 h-7 animate-pulse rounded bg-soft" />
                ),
              )}
            </div>
            <DropdownMenuItem asChild className="mt-1 rounded-lg px-2 py-1.5 text-sm font-semibold text-primary">
              <Link href="/categories">
                All categories <ArrowRight className="size-3.5" />
              </Link>
            </DropdownMenuItem>
          </div>

          <div className="flex flex-col gap-2">
            <p className={eyebrow}>{data?.show?.state === "upcoming" ? "Coming soon" : "On view now"}</p>
            {data?.show ? (
              <DropdownMenuItem asChild className="flex-col items-stretch gap-2 rounded-lg p-2">
                <Link href={`/shows/${data.show.slug}`}>
                  {cover && (
                    <span className="relative block aspect-[4/3] overflow-hidden bg-mat">
                      <Image src={cover} alt="" fill sizes="240px" className="object-cover" />
                    </span>
                  )}
                  <span className="font-display text-xl leading-tight">{data.show.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {showDates(data.show)} · {data.show.count} works
                  </span>
                </Link>
              </DropdownMenuItem>
            ) : (
              <span className="mx-2 aspect-[4/3] animate-pulse rounded bg-soft" />
            )}
            <DropdownMenuItem asChild className="rounded-lg px-2 py-1.5 text-sm font-semibold text-primary">
              <Link href="/shows">
                All shows <ArrowRight className="size-3.5" />
              </Link>
            </DropdownMenuItem>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
