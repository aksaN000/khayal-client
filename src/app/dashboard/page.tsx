import { redirect } from "next/navigation";
import { currentUser } from "@/lib/require-role";
import { dashboardPath } from "@/lib/types";

export default async function DashboardIndex() {
  const user = await currentUser("/dashboard");
  redirect(user.role === "seller" && user.sellerStatus !== "approved" ? "/dashboard/user/become-seller" : dashboardPath(user.role));
}
