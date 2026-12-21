import { BadgeCheck, Brush } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import PersonalOverview, { type Overview } from "@/components/dashboard/PersonalOverview";
import { StatusBadge } from "@/components/dashboard/ui";
import { currentUser } from "@/lib/require-role";

export const metadata: Metadata = { title: "Dashboard" };

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

function ArtistCard({ application, verified, makesArt, userId }: { application: Overview["application"]; verified: boolean; makesArt: boolean; userId: string }) {
  const what = application?.type === "verify" ? "verification request" : "shop application";
  if (application?.status === "pending") {
    return (
      <section className="border bg-card p-5">
        <h2 className="flex items-center justify-between font-sans text-base font-semibold">
          Your {what} <StatusBadge tone="warning">Under review</StatusBadge>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We received it on {day(application.createdAt)}. Our team checks every request by hand, usually within two days.
        </p>
      </section>
    );
  }
  if (application?.status === "rejected") {
    return (
      <section className="border bg-card p-5">
        <h2 className="flex items-center justify-between font-sans text-base font-semibold">
          Your {what} <StatusBadge tone="danger">Needs changes</StatusBadge>
        </h2>
        {application.rejectionReason && <p className="mt-3 border border-destructive/30 bg-destructive/5 p-3 text-sm">{application.rejectionReason}</p>}
        <Link href="/dashboard/user/become-seller" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
          Update and apply again
        </Link>
      </section>
    );
  }
  if (verified) {
    return (
      <section className="border bg-card p-5">
        <h2 className="flex items-center gap-2 font-sans text-base font-semibold">
          <BadgeCheck className="size-4 text-primary" aria-hidden /> You are a verified artist
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The tick shows on your profile and posts. Open a shop any time if you want to offer work.</p>
        <div className="mt-3 flex gap-4 text-sm font-semibold">
          <Link href={`/people/${userId}`} className="text-primary hover:underline">
            My profile
          </Link>
          <Link href="/dashboard/user/become-seller" className="text-primary hover:underline">
            Open a shop
          </Link>
        </div>
      </section>
    );
  }
  return (
    <section className="border bg-card p-5">
      <h2 className="flex items-center gap-2 font-sans text-base font-semibold">
        <Brush className="size-4 text-primary" aria-hidden /> {makesArt ? "Get the verified tick" : "Do you make art?"}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {makesArt
          ? "Get verified for a tick that shows your work is your own. Open a shop as well only if you want to sell."
          : "Switch on \u201cI make art\u201d in your profile to share your work. After that you can get verified, and open a shop only if you want to sell."}
      </p>
      <Link href={makesArt ? "/dashboard/user/become-seller" : "/dashboard/user/profile"} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
        {makesArt ? "Get verified" : "Switch on \u201cI make art\u201d"}
      </Link>
    </section>
  );
}

export default async function UserOverview() {
  const user = await currentUser("/dashboard/user");
  return <PersonalOverview name={user.name} side={(data) => <ArtistCard application={data.application} verified={user.artistVerified} makesArt={user.makesArt} userId={user.id} />} />;
}
