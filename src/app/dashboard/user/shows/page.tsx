import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/dashboard/ui";
import CuratorShows from "@/components/show/CuratorShows";
import { currentUser } from "@/lib/require-role";

export const metadata: Metadata = { title: "Shows" };

export default async function Page() {
  const user = await currentUser("/dashboard/user/shows");
  const canCurate = user.artistVerified || (user.role === "seller" && user.sellerStatus === "approved");
  if (!canCurate)
    return (
      <div className="flex flex-col gap-8">
        <PageTitle title="Shows" description="Shows on Khayal are curated by verified artists and studios." />
        <section className="max-w-2xl border bg-card p-6">
          <h2 className="font-sans text-base font-semibold">How to curate a show</h2>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] text-muted-foreground">
            <li>
              Switch on <span className="text-foreground">I make art</span> in{" "}
              <Link href="/dashboard/user/profile" className="font-semibold text-primary underline-offset-4 hover:underline">
                My profile
              </Link>
              .
            </li>
            <li>
              Ask for the verified tick from{" "}
              <Link href="/dashboard/user/become-seller" className="font-semibold text-primary underline-offset-4 hover:underline">
                Get verified
              </Link>
              , with an ID and a few photos of work in progress.
            </li>
            <li>Once verified, come back here to gather works, write a statement and send the show for review.</li>
          </ol>
          <Link href="/shows" className="mt-5 inline-flex h-11 items-center rounded-full border px-5 font-semibold hover:bg-soft">
            See the shows on now
          </Link>
        </section>
      </div>
    );
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Shows" description="Curate a show of works you love, under your own name." />
      <CuratorShows curator={user.name} />
    </div>
  );
}
