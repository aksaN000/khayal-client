import type { Metadata } from "next";
import TeamLog from "@/components/dashboard/admin/TeamLog";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Team log" };

export default function TeamLogPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Team log" description="Every action the Khayal team takes that changes something: who did it, to what, and when." />
      <TeamLog />
    </div>
  );
}
