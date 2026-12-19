import type { Metadata } from "next";
import Applications from "@/components/dashboard/admin/Applications";
import UsersTable from "@/components/dashboard/admin/UsersTable";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Artists" };

export default function SellersPage() {
  return (
    <div className="flex flex-col gap-10">
      <PageTitle title="Artists" description="Review verification and shop requests, then manage artists: verify, open or close a shop, or remove a tick." />
      <section className="flex flex-col gap-4">
        <h2 className="text-3xl">Applications</h2>
        <Applications />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-3xl">All artists</h2>
        <UsersTable fixedGroup="artist" />
      </section>
    </div>
  );
}
