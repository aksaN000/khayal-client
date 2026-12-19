import Image from "next/image";
import Link from "next/link";
import { PastShow } from "@/components/show/ShowCard";
import CollectionGrid from "@/components/collections/CollectionGrid";
import { apiFetch } from "@/lib/api";
import type { CollectionCard } from "@/lib/collections";
import { serverFetch } from "@/lib/server-api";
import type { ShowSummary } from "@/lib/show";

export type CreditedWork = { _id: string; title: string; image: string | null; studioId: string; studio: string; sold: boolean; print?: boolean };

// What a profile shows beyond its own posts: works made at studios, and shows the person or studio has been in.
export default async function ProfileExtras({ id, credits = [] }: { id: string; credits?: CreditedWork[] }) {
  const [shows, collections] = await Promise.all([
    apiFetch<ShowSummary[]>(`/shows/of/${id}`).catch(() => [] as ShowSummary[]),
    // signed in, so someone who blocked the person does not see their collections
    serverFetch<CollectionCard[]>(`/collections/of/${id}`).catch(() => [] as CollectionCard[]),
  ]);
  if (credits.length === 0 && shows.length === 0 && collections.length === 0) return null;
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {collections.length > 0 && (
        <section aria-label="Collections" className="flex flex-col gap-4 lg:col-span-2">
          <h2 className="font-sans text-lg font-semibold">Collections</h2>
          <CollectionGrid collections={collections} className="lg:grid-cols-5" />
        </section>
      )}
      {credits.length > 0 && (
        <section aria-label="Made at studios" className="flex flex-col gap-4">
          <h2 className="font-sans text-lg font-semibold">Made at studios</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {credits.map((work) => (
              <li key={work._id}>
                <Link href={`/listings/${work._id}`} className="group flex flex-col gap-1.5">
                  <span className="relative block aspect-square bg-mat">{work.image && <Image src={work.image} alt="" fill sizes="200px" className="object-contain p-3" />}</span>
                  <span className="truncate font-display text-lg italic group-hover:underline">{work.title}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {work.print ? "Printed" : "Made"} at {work.studio}
                    {work.sold ? " · collected" : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {shows.length > 0 && (
        <section aria-label="Shows" className="flex flex-col gap-4">
          <h2 className="font-sans text-lg font-semibold">Shows</h2>
          <div className="border-t">
            {shows.map((show) => (
              <PastShow key={show._id} show={show} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
