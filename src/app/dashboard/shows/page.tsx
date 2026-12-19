import { redirect } from "next/navigation";
import { currentUser } from "@/lib/require-role";

// "Curate a show" from the public Shows page lands on the right dashboard for whoever is signed in.
export default async function CurateRedirect() {
  const user = await currentUser("/dashboard/shows");
  redirect(user.role === "admin" ? "/dashboard/admin/shows" : user.role === "seller" && user.sellerStatus === "approved" ? "/dashboard/seller/shows" : "/dashboard/user/shows");
}
