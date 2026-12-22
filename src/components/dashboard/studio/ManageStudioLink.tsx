"use client";

import { PenLine } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { useMyStudios } from "@/lib/studio";

export default function ManageStudioLink({ studioId }: { studioId: string }) {
  const { data: session } = useSession();
  const studios = useMyStudios(Boolean(session));
  if (!studios?.some((studio) => studio._id === studioId)) return null;
  return (
    <Link href={`/dashboard/studio/${studioId}`} className="flex h-11 items-center gap-2 rounded-full border bg-card px-5 font-semibold hover:bg-soft">
      <PenLine className="size-4" aria-hidden /> Manage studio
    </Link>
  );
}
