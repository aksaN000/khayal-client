import { redirect } from "next/navigation";

// Purchases live with everyone's collecting pages now.
export default function Page() {
  redirect("/dashboard/user/orders");
}
