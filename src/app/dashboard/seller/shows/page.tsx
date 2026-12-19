import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/ui";
import CuratorShows from "@/components/show/CuratorShows";
import { currentUser } from "@/lib/require-role";

export const metadata: Metadata = { title: "Shows" };

export default async function Page() {
  const user = await currentUser("/dashboard/seller/shows");
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Shows" description="Curate a show of works you love, under your own name." />
      <CuratorShows curator={user.name} />
    </div>
  );
}
