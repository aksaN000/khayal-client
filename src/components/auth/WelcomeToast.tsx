"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";

export default function WelcomeToast() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const shown = useRef(false);

  useEffect(() => {
    const kind = params.get("welcome");
    if (!kind || isPending || shown.current) return;
    shown.current = true;
    if (kind === "bye") {
      if (!session) toast.success("You have logged out. Come back soon.");
    } else if (session) {
      const first = session.user.name.split(" ")[0];
      const message =
        kind === "google"
          ? `Welcome, ${first}. You are logged in with Google.`
          : kind === "new"
            ? `Welcome to Khayal, ${first}. Your account is ready.`
            : `Welcome back, ${first}.`;
      toast.success(message);
    }
    const next = new URLSearchParams(params.toString());
    next.delete("welcome");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [params, pathname, router, session, isPending]);

  return null;
}
