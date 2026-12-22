import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/dashboard/ui";
import { ApiError, apiFetch } from "@/lib/api";
import { requireRole } from "@/lib/require-role";
import { serverFetch } from "@/lib/server-api";

export default async function StudioLayout({ children, params }: LayoutProps<"/dashboard/studio/[id]">) {
  const { id } = await params;
  await requireRole(`/dashboard/studio/${id}`, "user", "seller");
  const result = await serverFetch<{ _id: string }>(`/studios/${id}`).catch((error: unknown) => error);
  // the API says "not found" to anyone outside a studio; when the studio does have a public page, say so plainly
  const outside = result instanceof ApiError && result.status === 404 && (await apiFetch(`/artists/${id}`).then(() => true, () => false));
  if (outside)
    return (
      <div className="flex max-w-2xl flex-col gap-6">
        <PageTitle title="Not your studio" description="This dashboard belongs to a studio you are not part of. Its team invites people from its own Team page." />
        <div className="flex flex-wrap gap-3">
          <Link href={`/artists/${id}`} className="flex h-11 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground">
            See the studio&apos;s page
          </Link>
          <Link href="/dashboard/studios" className="flex h-11 items-center rounded-full border px-5 font-semibold hover:bg-soft">
            Your studios
          </Link>
        </div>
      </div>
    );
  if (!result || result instanceof Error) notFound();
  return children;
}
