import type { Metadata } from "next";
import TeamView from "@/components/dashboard/studio/TeamView";
import { PageTitle } from "@/components/dashboard/ui";
import { studioProfile } from "../studio";

export const metadata: Metadata = { title: "Team" };

export default async function StudioTeamPage({ params }: PageProps<"/dashboard/studio/[id]/team">) {
  const { id } = await params;
  const studio = await studioProfile(id);
  return (
    <div className="flex flex-col gap-8">
      <PageTitle
        title="Team"
        description={
          studio.me.permissions.includes("team")
            ? `The people behind ${studio.name}, what each of them can do, and who you have invited.`
            : `The people behind ${studio.name} and what each of them can do.`
        }
      />
      <TeamView studioId={id} />
    </div>
  );
}
