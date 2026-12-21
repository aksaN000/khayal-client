"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MenuLink, MenuSection } from "@/components/ui/menu-parts";
import { loadCatalog } from "@/lib/catalog";
import type { Category } from "@/lib/listing";
import { type ShowSummary, showDates } from "@/lib/show";
import { cn } from "@/lib/utils";

const WAYS = [
  { href: "/listings", title: "All art", text: "Every work offered on Khayal" },
  { href: "/listings?sort=newest", title: "New this week", text: "Just added by artists and studios" },
  { href: "/listings?kind=original", title: "Originals", text: "One of a kind, from the artist's hand", kind: "original" },
  { href: "/listings?kind=print", title: "Fine-art prints", text: "Small signed editions", kind: "print" },
  { href: "/colours", title: "Colour field", text: "The whole collection, arranged by colour" },
];

export default function ArtMenu() {
  const pathname = usePathname();
  const [data, setData] = useState<{ categories: Category[]; show: ShowSummary | null; kinds: string[] | null } | null>(null);
  const active = ["/listings", "/categories", "/colours"].some((href) => pathname === href || pathname.startsWith(`${href}/`));

  const load = () => {
    if (data) return;
    loadCatalog().then(({ categories, shows, kinds }) =>
      setData({ categories: categories.slice(0, 8), show: shows.find((show) => show.state === "on-view") ?? shows.find((show) => show.state === "upcoming") ?? null, kinds }),
    );
  };

  const cover = data?.show?.cover?.thumb ?? data?.show?.cover?.url;

  return (
    <DropdownMenu onOpenChange={(open) => open && load()}>
      <DropdownMenuTrigger
        onPointerEnter={load}
        className={cn("flex items-center gap-1 whitespace-nowrap rounded-sm border-b pb-0.5 text-[15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background", active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
      >
        Art <ChevronDown className="size-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" sideOffset={14} className="w-[min(860px,calc(100vw-2rem))] p-0">
        <div className="grid gap-6 p-5 md:grid-cols-[0.95fr_1.45fr_0.9fr]">
          <MenuSection title="Browse">
            {WAYS.filter((way) => !way.kind || !data?.kinds || data.kinds.includes(way.kind)).map((way) => (
              <MenuLink key={way.href} href={way.href} title={way.title} text={way.text} display />
            ))}
          </MenuSection>

          <MenuSection title="Categories" className="md:border-x md:px-5">
            <div className="grid grid-cols-2 gap-x-2">
              {(data?.categories ?? Array.from({ length: 8 }, () => null)).map((category, index) =>
                category ? (
                  <MenuLink key={category._id} href={`/categories/${category.slug}`} title={category.name} text={`${category.availableCount ?? 0} works`} className="py-1.5" />
                ) : (
                  <span key={index} className="mx-2 my-2 h-7 animate-pulse rounded bg-soft" />
                ),
              )}
            </div>
            <MenuLink href="/categories" title="All categories" icon={ArrowRight} className="mt-1 font-semibold text-primary" />
          </MenuSection>

          <MenuSection title="Shows">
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
            <MenuLink href="/shows" title="All shows" icon={ArrowRight} className="font-semibold text-primary" />
          </MenuSection>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
