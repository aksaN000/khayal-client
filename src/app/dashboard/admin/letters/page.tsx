import type { Metadata } from "next";
import Subscribers from "@/components/dashboard/admin/Subscribers";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Letters" };

export default function LettersPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Letters" description="Everyone who signed up for Letters from Khayal in the footer. Export the list when a letter goes out." />
      <Subscribers />
    </div>
  );
}
