import { Flag } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState, PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Reports" description="Posts, comments and messages that people reported for a closer look." />
      <EmptyState
        icon={Flag}
        title="No reports"
        text="Report buttons arrive with the community feed and messages. Reported content will wait here for you to hide it, warn the person, or dismiss the report."
      />
    </div>
  );
}
