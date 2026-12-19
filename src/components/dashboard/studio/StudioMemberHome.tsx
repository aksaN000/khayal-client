"use client";

import Link from "next/link";
import { studioNav } from "@/components/dashboard/nav";
import { PageTitle } from "@/components/dashboard/ui";
import { PERMISSION_INFO, type StudioPermission } from "@/lib/studio";

type Props = { studio: { _id: string; name: string; suspended?: boolean; me: { roleName: string; permissions: StudioPermission[] } } };

// The studio home for roles that do not handle orders: what you can do here, without the sales figures.
export default function StudioMemberHome({ studio }: Props) {
  const { groups } = studioNav({ _id: studio._id, name: studio.name, permissions: studio.me.permissions });
  const places = groups.filter((group) => group.label !== "Home").flatMap((group) => group.items);
  // a paused studio cannot be run; its people can see who is in it and leave
  if (studio.suspended)
    return (
      <div className="flex flex-col gap-8">
        <PageTitle title={studio.name} description="The Khayal team paused this studio, so its works, orders and messages are closed for now. Contact us if you think this is a mistake." />
        <Link href={`/dashboard/studio/${studio._id}/team`} className="w-fit rounded-full border px-5 py-2.5 font-semibold hover:bg-soft">
          See the team, or leave the studio
        </Link>
      </div>
    );
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title={studio.name} description={`You are part of the studio as ${studio.me.roleName}. Sales and earnings stay with the roles that handle orders.`} />
      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">What your role covers</h2>
        {studio.me.permissions.length ? (
          <ul className="flex flex-wrap gap-2">
            {studio.me.permissions.map((permission) => (
              <li key={permission} className="rounded-full border bg-card px-3 py-1 text-sm" title={PERMISSION_INFO[permission].text}>
                {PERMISSION_INFO[permission].label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Your role has no rights yet. Whoever manages the team can give you some.</p>
        )}
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {places.map((item) => (
          <Link key={item.href} href={item.href} className="flex gap-3 border bg-card p-5 transition-colors hover:border-primary/50">
            <item.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0">
              <span className="block font-semibold">{item.label}</span>
              <span className="block text-sm text-muted-foreground">{item.description}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
