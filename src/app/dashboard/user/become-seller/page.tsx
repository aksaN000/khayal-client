import { BadgeCheck, Clock, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ApplicationForm from "@/components/dashboard/forms/ApplicationForm";
import { PageTitle } from "@/components/dashboard/ui";
import { currentUser } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";

export const metadata: Metadata = { title: "Become an artist" };

type Application = {
  _id: string;
  businessName: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  authorshipProof: string[];
  createdAt: string;
  reviewedAt: string | null;
};

const date = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));

export default async function BecomeSellerPage() {
  const user = await currentUser("/dashboard/user/become-seller");
  const application = await serverFetch<Application | null>("/seller-applications/mine").catch(() => null);
  const approved = user.role === "seller" && user.sellerStatus === "approved";

  return (
    <div className="flex flex-col gap-8">
      <PageTitle
        title="Become an artist on Khayal"
        description="Share your studio with people who care, and offer your work to collectors once our team has verified it."
      />

      {approved ? (
        <div className="flex max-w-2xl flex-col gap-4 border bg-card p-8">
          <BadgeCheck className="size-8 text-success" aria-hidden />
          <h2 className="text-3xl">Your studio is verified</h2>
          <p className="text-muted-foreground">You can add works and manage your sales from the artist dashboard.</p>
          <Link href="/dashboard/seller" className="flex h-12 w-fit items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground">
            Open the artist dashboard
          </Link>
        </div>
      ) : application?.status === "pending" ? (
        <div className="flex max-w-2xl flex-col gap-4 border bg-card p-8">
          <Clock className="size-8 text-primary" aria-hidden />
          <h2 className="text-3xl">Your application is with our team</h2>
          <p className="text-muted-foreground">
            We received the application for <span className="font-semibold text-foreground">{application.businessName}</span> on {date(application.createdAt)}.
            We check your ID and the photos of your work, usually within two days. You will get a notification as soon as we decide.
          </p>
          <div className="flex flex-wrap gap-3">
            {application.authorshipProof.map((url) => (
              <span key={url} className="relative size-20 bg-mat">
                <Image src={url} alt="" fill sizes="80px" className="object-cover" />
              </span>
            ))}
          </div>
        </div>
      ) : (
        <>
          {application?.status === "rejected" && (
            <div className="flex max-w-2xl gap-4 border border-destructive/40 bg-destructive/5 p-6">
              <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
              <div>
                <p className="font-semibold">Your last application was not approved</p>
                <p className="mt-1 text-[15px] text-muted-foreground">Reason: {application.rejectionReason}</p>
                <p className="mt-2 text-sm text-muted-foreground">You can fix this and apply again below.</p>
              </div>
            </div>
          )}
          <ul className="grid max-w-2xl gap-3 text-[15px] text-muted-foreground sm:grid-cols-3">
            <li className="border-t-2 border-foreground pt-3">
              <span className="block font-display text-xl text-foreground">1. Tell us about you</span>Your studio name and a short artist statement.
            </li>
            <li className="border-t-2 border-foreground pt-3">
              <span className="block font-display text-xl text-foreground">2. Show it is your work</span>An ID and a few photos from your studio.
            </li>
            <li className="border-t-2 border-foreground pt-3">
              <span className="block font-display text-xl text-foreground">3. We review</span>Usually within two days, then you can offer work.
            </li>
          </ul>
          <ApplicationForm defaultName={user.name} />
        </>
      )}
    </div>
  );
}
