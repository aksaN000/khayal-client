import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/dashboard/ui";
import { studioProfile } from "../studio";

export const metadata: Metadata = { title: "Not part of your role" };

// what each right covers, in the words the Team page uses
const RIGHTS: Record<string, string> = {
  works: "the studio's works",
  orders: "orders and sales",
  messages: "the studio's messages",
  posts: "posts and comments",
  shows: "shows",
  team: "the team and its roles",
  settings: "the studio page settings",
};

export default async function NoAccess({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ need?: string }> }) {
  const [{ id }, { need }] = await Promise.all([params, searchParams]);
  const studio = await studioProfile(id);
  const what = (need && RIGHTS[need]) || "this page";
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageTitle title="Not part of your role" description={`Your role at ${studio.name}, ${studio.me.roleName}, does not include ${what}.`} />
      <p className="text-[15px] text-muted-foreground">Roles are set by the studio&apos;s owner or by someone who looks after its team. If you need this, ask them to change your role.</p>
      <div className="flex flex-wrap gap-3">
        <Link href={`/dashboard/studio/${id}`} className="flex h-11 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground">
          Back to {studio.name}
        </Link>
        <Link href={`/dashboard/studio/${id}/team`} className="flex h-11 items-center rounded-full border px-5 font-medium hover:bg-soft">
          See the team
        </Link>
      </div>
    </div>
  );
}
