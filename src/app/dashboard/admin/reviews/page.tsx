import type { Metadata } from "next";
import AdminReviews from "@/components/dashboard/admin/AdminReviews";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Reviews" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Reviews" description="Every review on Khayal. Hide abusive or fake ones, or remove them." />
      <AdminReviews />
    </div>
  );
}
