import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto grid page-width items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2">
      <div className="art-mat mx-auto flex aspect-[4/5] w-full max-w-sm items-center justify-center p-10" aria-hidden>
        <div className="flex size-full items-center justify-center border border-dashed border-muted-foreground/40">
          <span className="font-display text-7xl text-muted-foreground">404</span>
        </div>
      </div>
      <div className="flex flex-col gap-5">
        <p className="eyebrow text-muted-foreground">Page not found</p>
        <h1 className="text-5xl leading-tight sm:text-6xl">This wall is empty.</h1>
        <p className="max-w-md text-[17px] leading-relaxed text-muted-foreground">
          The page you were looking for has moved, or the work has found a new home. The rest of the collection is still here.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/listings" className="flex h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground">
            Explore the collection
          </Link>
          <Link href="/" className="flex h-12 items-center rounded-full border px-6 font-semibold hover:bg-soft">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
