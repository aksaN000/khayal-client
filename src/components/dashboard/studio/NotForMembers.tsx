"use client";

import { useSession } from "@/lib/auth-client";
import { useMyStudios } from "@/lib/studio";

// Follow, message, report and block are for visitors; a studio's own team sees "Manage studio" instead.
export default function NotForMembers({ studioId, children }: { studioId: string; children: React.ReactNode }) {
  const { data: session } = useSession();
  const studios = useMyStudios(Boolean(session));
  if (studios?.some((studio) => studio._id === studioId)) return null;
  return <>{children}</>;
}
