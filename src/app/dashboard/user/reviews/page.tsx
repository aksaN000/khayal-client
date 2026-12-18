import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/ui";
import MyReviews from "@/components/reviews/MyReviews";

export const metadata: Metadata = { title: "My reviews" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8">
      <PageTitle title="My reviews" description="Reviews you wrote for studios. You can review each delivered order once." />
      <MyReviews />
    </div>
  );
}
