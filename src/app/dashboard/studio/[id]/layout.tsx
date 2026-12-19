import { notFound } from "next/navigation";
import { requireRole } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";

export default async function StudioLayout({ children, params }: LayoutProps<"/dashboard/studio/[id]">) {
  const { id } = await params;
  await requireRole(`/dashboard/studio/${id}`, "user", "seller");
  const studio = await serverFetch<{ _id: string }>(`/studios/${id}`).catch(() => null);
  if (!studio) notFound();
  return children;
}
