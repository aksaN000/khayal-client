import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not allowed" };

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
      <p className="eyebrow text-muted-foreground">403</p>
      <h1 className="mt-3 text-5xl leading-tight">This room is not open to you</h1>
      <p className="mt-4 text-[17px] text-muted-foreground">
        Your account does not have access to this page. If you think it should, log in with the right account or write to us.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" className="flex h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground">
          Go to my dashboard
        </Link>
        <Link href="/contact" className="flex h-12 items-center rounded-full border px-6 font-semibold hover:bg-soft">
          Contact us
        </Link>
      </div>
    </div>
  );
}
