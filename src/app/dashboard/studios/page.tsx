import { Building2, Clock, Crown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ApplicationForm from "@/components/dashboard/forms/ApplicationForm";
import InviteActions from "@/components/dashboard/studio/InviteActions";
import { EmptyState, PageTitle, Panel } from "@/components/dashboard/ui";
import { PERMISSION_INFO, type MyStudio, type StudioPermission } from "@/lib/studio";
import { requireRole } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";
import { initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Studios" };

type Invite = { _id: string; studio: { _id: string; name: string; image: string | null }; roleName: string | null; permissions: StudioPermission[]; invitedBy: string | null; createdAt: string };
type Application = { type?: "verify" | "shop"; businessName: string | null; status: "pending" | "approved" | "rejected"; rejectionReason: string | null };

function Logo({ name, image }: { name: string; image: string | null }) {
  return (
    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft font-semibold">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image ? <img src={image} alt="" className="size-full object-cover" /> : initials(name)}
    </span>
  );
}

export default async function StudiosPage() {
  const user = await requireRole("/dashboard/studios", "user", "seller");
  const [studios, invites, application] = await Promise.all([
    serverFetch<MyStudio[]>("/studios/mine").catch(() => [] as MyStudio[]),
    serverFetch<Invite[]>("/studios/invites/mine").catch(() => [] as Invite[]),
    serverFetch<Application | null>("/seller-applications/mine").catch(() => null),
  ]);
  const pendingStudio = application?.status === "pending" && application.businessName;
  const verified = user.artistVerified || (user.role === "seller" && user.sellerStatus === "approved");

  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Studios" description="A studio has its own page, works, orders and messages, run by a team you choose. You can belong to several studios and still have your own profile." />

      {invites.length > 0 && (
        <Panel title="Invitations">
          <ul className="flex flex-col">
            {invites.map((invite) => (
              <li key={invite._id} className="flex flex-wrap items-center gap-4 border-b p-5 last:border-0">
                <Logo name={invite.studio.name} image={invite.studio.image} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{invite.studio.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {invite.invitedBy ? `${invite.invitedBy} invited you` : "You were invited"}
                    {invite.roleName ? ` as ${invite.roleName}` : ""}.{" "}
                    {invite.permissions.length ? `You will be able to: ${invite.permissions.map((p) => PERMISSION_INFO[p].label.toLowerCase()).join(", ")}.` : "The role has no rights in the dashboard yet."}
                  </p>
                </div>
                <InviteActions inviteId={invite._id} studioName={invite.studio.name} />
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Your studios">
        {studios.length === 0 ? (
          <EmptyState icon={Building2} title="You are not part of a studio yet" text="Open your own below, or accept an invitation from a studio." />
        ) : (
          <ul className="grid gap-px bg-border sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
            {studios.map((studio) => (
              <li key={studio._id} className="flex items-center gap-4 bg-card p-5">
                <Logo name={studio.name} image={studio.image} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <span className="truncate">{studio.name}</span>
                    {studio.owner && <Crown className="size-4 shrink-0 text-primary" aria-label="Owner" />}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {studio.roleName}
                    {studio.suspended && <span className="text-destructive"> · Paused by the Khayal team</span>}
                  </p>
                  <div className="touch-hits mt-2 flex gap-4 text-sm font-semibold">
                    <Link href={studio.suspended ? `/dashboard/studio/${studio._id}/team` : `/dashboard/studio/${studio._id}`} className="text-primary underline-offset-4 hover:underline">
                      {studio.suspended ? "See the team or leave" : "Open dashboard"}
                    </Link>
                    <Link href={`/artists/${studio._id}`} className="underline-offset-4 hover:underline">
                      View page
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">Open a studio</h2>
        {pendingStudio ? (
          <div className="flex max-w-2xl items-start gap-4 border bg-card p-6">
            <Clock className="size-6 shrink-0 text-primary" aria-hidden />
            <p className="text-muted-foreground">
              Your application for <span className="font-semibold text-foreground">{application.businessName}</span> is with our team. We usually reply within two days and will tell you in your notifications.
            </p>
          </div>
        ) : (
          <>
            <p className="max-w-2xl text-muted-foreground">
              A studio can offer work by its own artists, artists it represents, or artists who are not on Khayal, credited by name. Print rooms and galleries are welcome too. You become its owner and can invite your team after approval.
            </p>
            <ApplicationForm type="shop" verified={verified} studioOnly />
          </>
        )}
      </section>
    </div>
  );
}
