"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export function useLoginGate() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  return {
    session,
    userId: session?.user.id ?? null,
    requireLogin: () => {
      if (session) return true;
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return false;
    },
  };
}
