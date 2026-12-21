import { Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ArtworkCard from "@/components/art/ArtworkCard";
import { Face } from "@/components/community/PostCard";
import ReportDialog from "@/components/community/ReportDialog";
import CollectionOwnerBar, { RemoveFromCollection } from "@/components/collections/CollectionOwnerBar";
import ShareLink from "@/components/collections/ShareLink";
import { ApiError } from "@/lib/api";
import type { Collection } from "@/lib/collections";
import { serverFetch } from "@/lib/server-api";

const getCollection = cache(async (id: string) => {
  try {
    return await serverFetch<Collection>(`/collections/${id}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const collection = await getCollection((await params).id);
  if (!collection) return { title: "Collection not found" };
  return { title: `${collection.name}, gathered by ${collection.owner.name}`, description: collection.note || `${collection.count} works on Khayal`, ...(collection.public ? {} : { robots: { index: false } }) };
}

export default async function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const collection = await getCollection((await params).id);
  if (!collection) notFound();
  const owner = collection.owner;
  const ownerHref = owner.hasShop && owner.businessName ? `/artists/${owner._id}` : `/people/${owner._id}`;
  return (
    <div className="mx-auto page-width px-5 pb-20 sm:px-8">
      <section className="flex flex-col gap-6 border-b py-14 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            A collection {!collection.public && <Lock className="size-3" aria-label="Private" />}
          </p>
          <h1 className="mt-3 text-5xl leading-none sm:text-6xl">{collection.name}</h1>
          {collection.note && <p className="mt-4 text-lg text-muted-foreground">{collection.note}</p>}
          <Link href={ownerHref} className="mt-5 inline-flex items-center gap-2.5 text-sm hover:underline">
            <Face name={collection.owner.name} image={collection.owner.image} size={32} />
            Gathered by {collection.owner.name} · {collection.count} {collection.count === 1 ? "work" : "works"}
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {collection.public && <ShareLink title={collection.name} />}
          {collection.mine && <CollectionOwnerBar collection={collection} />}
          {!collection.mine && collection.public && <ReportDialog targetType="collection" targetId={collection._id} ownerId={collection.owner._id} />}
        </div>
      </section>
      {collection.works.length === 0 ? (
        <div className="mt-10 bg-mat p-10 text-center">
          <h2 className="text-3xl">Nothing gathered yet</h2>
          <p className="mt-2 text-muted-foreground">{collection.mine ? "Open any work and choose Add to a collection." : "Come back once a few works are here."}</p>
          {collection.mine && (
            <Link href="/listings" className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">
              Explore the collection
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-12 pt-12 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {collection.works.map((work) => (
            <div key={work._id} className="relative">
              <ArtworkCard listing={work} />
              {collection.mine && <RemoveFromCollection collectionId={collection._id} work={{ _id: work._id, title: work.title }} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
