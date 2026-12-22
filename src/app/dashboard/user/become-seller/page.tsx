import { BadgeCheck, Brush, Clock, Store, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ApplicationForm from "@/components/dashboard/forms/ApplicationForm";
import { PageTitle } from "@/components/dashboard/ui";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Artist verification" };

type Application = {
  _id: string;
  type?: "verify" | "shop";
  businessName: string | null;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  authorshipProof: string[];
  createdAt: string;
  reviewedAt: string | null;
};

const date = (value: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", year: "numeric" }).format(new Date(value));

const STEPS = {
  verify: [
    ["1. Tell us about your work", "A short artist statement for your profile."],
    ["2. Show it is your work", "An ID and a few photos of work in progress."],
    ["3. We review", "Usually within two days, then the tick appears on your profile and posts."],
  ],
  shop: [
    ["1. Tell collectors about your work", "A short statement shown with your works."],
    ["2. Show it is your work", "An ID and a few photos of work in progress."],
    ["3. We review", "Usually within two days, then you can offer work."],
  ],
  openShop: [
    ["1. Tell collectors about your work", "A short statement shown with your works."],
    ["2. We review", "Usually within two days, then you can offer work."],
  ],
} as const;

export default async function BecomeSellerPage({ searchParams }: { searchParams: Promise<{ path?: string }> }) {
  const user = await currentUser("/dashboard/user/become-seller");
  const { path } = await searchParams;
  const application = await serverFetch<Application | null>("/seller-applications/mine").catch(() => null);
  const shopOpen = user.role === "seller" && user.sellerStatus === "approved";
  const verified = user.artistVerified || shopOpen;
  const chosen: "verify" | "shop" = verified ? "shop" : path === "shop" || path === "verify" ? path : user.role === "seller" ? "shop" : "verify";

  return (
    <div className="flex flex-col gap-8">
      <PageTitle
        title="Artist verification"
        description="Get the verified tick to show your work is your own. Open a shop as well only if you want to offer work to collectors."
      />

      {shopOpen ? (
        <Card icon={<BadgeCheck className="size-8 text-success" aria-hidden />} title="Your shop is open">
          <p className="text-muted-foreground">You are a verified artist and can add works and manage your sales from the artist dashboard.</p>
          <Link href="/dashboard/seller" className="flex h-12 w-fit items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground">
            Open the artist dashboard
          </Link>
        </Card>
      ) : application?.status === "pending" ? (
        <Card icon={<Clock className="size-8 text-primary" aria-hidden />} title={application.type === "verify" ? "Your verification request is with our team" : "Your shop application is with our team"}>
          <p className="text-muted-foreground">
            We received {application.type === "verify" || !application.businessName ? "your request" : <>the application for <span className="font-semibold text-foreground">{application.businessName}</span></>} on{" "}
            {date(application.createdAt)}. {application.authorshipProof.length ? "We check your ID and the photos of your work" : "We check your shop details"}, usually within two days. You will get a
            notification as soon as we decide.
          </p>
          {application.authorshipProof.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {application.authorshipProof.map((url) => (
                <span key={url} className="relative size-20 bg-mat">
                  <Image src={url} alt="" fill sizes="80px" className="object-cover" />
                </span>
              ))}
            </div>
          )}
        </Card>
      ) : !user.makesArt ? (
        <Card icon={<Brush className="size-8 text-primary" aria-hidden />} title="Verification is for artists">
          <p className="text-muted-foreground">
            The tick shows that the work someone shares is their own, so it is for people who make art, hobbyists included. Switch on &ldquo;I make art&rdquo; in your profile and you can
            share your work and ask to be verified.
          </p>
          <p className="text-muted-foreground">Running a gallery, print room or studio instead? You can open a studio without being an artist yourself.</p>
          <div className="flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/dashboard/user/profile" className="text-primary hover:underline">
              Switch on &ldquo;I make art&rdquo;
            </Link>
            <Link href="/dashboard/studios" className="hover:underline">
              Open a studio
            </Link>
          </div>
        </Card>
      ) : (
        <>
          {verified && (
            <Card icon={<BadgeCheck className="size-8 text-primary" aria-hidden />} title="You are a verified artist">
              <p className="text-muted-foreground">
                The tick shows on your profile and posts. Sharing stays free and you never have to sell. If one day you want to offer work to collectors, you can open a shop below
                without sending your ID again.
              </p>
              <Link href={`/people/${user.id}`} className="w-fit text-sm font-semibold text-primary hover:underline">
                View my profile
              </Link>
            </Card>
          )}
          {application?.status === "rejected" && (
            <div className="flex max-w-2xl gap-4 border border-destructive/40 bg-destructive/5 p-6">
              <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
              <div>
                <p className="font-semibold">Your last {application.type === "verify" ? "verification request" : "shop application"} was not approved</p>
                <p className="mt-1 text-[15px] text-muted-foreground">Reason: {application.rejectionReason}</p>
                <p className="mt-2 text-sm text-muted-foreground">You can fix this and apply again below.</p>
              </div>
            </div>
          )}
          {!verified && (
            <div className="grid max-w-2xl gap-3 sm:grid-cols-2" role="radiogroup" aria-label="What would you like?">
              <PathOption
                href="?path=verify"
                active={chosen === "verify"}
                icon={<Brush className="size-5 text-primary" aria-hidden />}
                title="Get verified"
                text="For anyone who makes art, hobbyists too. A tick on your profile and posts. Nothing to sell."
              />
              <PathOption
                href="?path=shop"
                active={chosen === "shop"}
                icon={<Store className="size-5 text-primary" aria-hidden />}
                title="Get verified and sell"
                text="The tick, plus a shop under your own name where collectors can collect your work. Studios open from Dashboard > Studios."
              />
            </div>
          )}
          <ul className="grid max-w-2xl gap-3 text-[15px] text-muted-foreground sm:grid-cols-3">
            {(verified ? STEPS.openShop : STEPS[chosen]).map(([title, text]) => (
              <li key={title} className="border-t-2 border-foreground pt-3">
                <span className="block font-display text-xl text-foreground">{title}</span>
                {text}
              </li>
            ))}
          </ul>
          <ApplicationForm key={chosen} type={chosen} verified={verified} />
        </>
      )}
    </div>
  );
}

function Card({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex max-w-2xl flex-col gap-4 border bg-card p-6 sm:p-8">
      {icon}
      <h2 className="text-2xl">{title}</h2>
      {children}
    </div>
  );
}

function PathOption({ href, active, icon, title, text }: { href: string; active: boolean; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link
      href={href}
      role="radio"
      aria-checked={active}
      scroll={false}
      className={cn("flex gap-3 rounded-xl border p-4 transition-colors", active ? "border-primary bg-primary/5" : "bg-card hover:border-foreground/30")}
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">{text}</span>
      </span>
    </Link>
  );
}
