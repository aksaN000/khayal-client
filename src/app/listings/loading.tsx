import { ArtworkCardSkeleton } from "@/components/art/ArtworkCard";

export default function Loading() {
  return (
    <div className="mx-auto page-width px-5 sm:px-8">
      <div className="pb-6 pt-14">
        <div className="h-14 w-72 animate-pulse rounded bg-soft" />
        <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded bg-soft" />
      </div>
      <div className="grid gap-12 pb-12 pt-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="hidden h-96 animate-pulse rounded bg-soft lg:block" />
        <div className="grid grid-cols-2 gap-x-3 sm:gap-x-8 gap-y-8 sm:gap-y-12 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
          {Array.from({ length: 6 }, (_, index) => (
            <ArtworkCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
