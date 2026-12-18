import { redirect } from "next/navigation";
import { requireRole } from "@/lib/require-role";

export default async function SellerLayout({ children }: LayoutProps<"/dashboard/seller">) {
  const user = await requireRole("/dashboard/seller", "seller");
  if (user.sellerStatus !== "approved") redirect("/dashboard/user/become-seller");
  return children;
}
