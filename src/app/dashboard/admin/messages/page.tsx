import type { Metadata } from "next";
import Inbox from "@/components/dashboard/admin/Inbox";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Messages" description="Notes sent through the contact page. Unread ones are counted on the sidebar." />
      <Inbox />
    </div>
  );
}
