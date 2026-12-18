import type { Metadata } from "next";
import AdminCategories from "@/components/dashboard/admin/AdminCategories";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="Categories" description="Create and edit categories. A category that still has works can be hidden, not deleted." />
      <AdminCategories />
    </div>
  );
}
