"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
      <p className="eyebrow text-muted-foreground">Something went wrong</p>
      <h1 className="mt-3 text-5xl leading-tight">The brush slipped.</h1>
      <p className="mt-4 text-[17px] text-muted-foreground">
        This page could not load just now. Please try again. If it keeps happening, let us know through the contact page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="flex h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground">
          Try again
        </button>
        <Link href="/contact" className="flex h-12 items-center rounded-full border px-6 font-semibold hover:bg-soft">
          Contact us
        </Link>
      </div>
    </div>
  );
}
