import type { Metadata } from "next";
import Link from "next/link";
import { StudioProfileForm } from "@/components/dashboard/forms/StudioForm";
import StudioMessagesSetting from "@/components/dashboard/studio/StudioMessagesSetting";
import { PageTitle } from "@/components/dashboard/ui";
import { studioFor } from "../studio";

export const metadata: Metadata = { title: "Studio settings" };

export default async function StudioSettingsPage({ params }: PageProps<"/dashboard/studio/[id]/settings">) {
  const { id } = await params;
  const studio = await studioFor(id, "settings");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Studio settings" description="What collectors see on the studio's page, works and posts.">
        <Link href={`/artists/${id}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          View the studio page
        </Link>
      </PageTitle>
      <StudioProfileForm studio={studio} />
      {studio.me.permissions.includes("messages") && <StudioMessagesSetting studioId={id} initial={studio.messagesFrom ?? "everyone"} />}
    </div>
  );
}
