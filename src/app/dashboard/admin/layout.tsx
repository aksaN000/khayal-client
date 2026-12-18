import { requireRole } from "@/lib/require-role";

export default async function AdminLayout({ children }: LayoutProps<"/dashboard/admin">) {
  await requireRole("/dashboard/admin", "admin");
  return children;
}
