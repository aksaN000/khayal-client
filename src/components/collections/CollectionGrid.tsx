import { Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CollectionCard } from "@/lib/collections";
import { cn } from "@/lib/utils";

// Collections as small mosaics of their first works.
export default function CollectionGrid({ collections, className }: { collections: CollectionCard[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-4", className)}>
      {collections.map((collection) => (
        <li key={collection._id}>
          <Link href={`/collections/${collection._id}`} className="group block">
            <span className="grid aspect-square grid-cols-2 grid-rows-2 gap-1 bg-mat p-2 transition-[padding] duration-500 group-hover:p-1.5">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={cn("relative overflow-hidden bg-soft", collection.covers.length === 1 && i === 0 && "col-span-2 row-span-2", collection.covers.length === 1 && i > 0 && "hidden")}>
                  {collection.covers[i] && <Image src={collection.covers[i]} alt="" fill sizes="(min-width: 1024px) 12vw, 25vw" className="object-cover" />}
                </span>
              ))}
            </span>
            <span className="mt-3 flex items-center gap-1.5 font-display text-xl leading-tight group-hover:underline">
              <span className="truncate">{collection.name}</span>
              {!collection.public && <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Private" />}
            </span>
            <span className="text-sm text-muted-foreground">
              {collection.count} {collection.count === 1 ? "work" : "works"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
