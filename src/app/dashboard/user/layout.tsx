import { requireRole } from "@/lib/require-role";

export default async function UserLayout({ children }: LayoutProps<"/dashboard/user">) {
  await requireRole("/dashboard/user", "user", "seller");
  return children;
}
