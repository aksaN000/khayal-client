import type { Metadata } from "next";
import AdminShows from "@/components/dashboard/admin/AdminShows";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Shows" };

export default function AdminShowsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Shows" description="Curate shows, and read the shows studios and verified artists propose before they open." />
      <AdminShows />
    </div>
  );
}
