"use client";

import { Info } from "lucide-react";
import { useHeldBack } from "@/lib/identity";
import type { StudioPermission } from "@/lib/studio";
import { cn } from "@/lib/utils";

const DOING: Partial<Record<StudioPermission, string>> = {
  messages: "its messages, so you are writing as yourself",
  posts: "posting for it, so this is shared as yourself",
};

// Said where you act while using Khayal as a studio whose role does not cover this, so nobody is surprised whose name it goes out under.
export default function RoleNote({ permission, className }: { permission: StudioPermission; className?: string }) {
  const held = useHeldBack(permission);
  if (!held) return null;
  return (
    <p className={cn("flex items-start gap-2 bg-soft px-3 py-2 text-xs leading-snug text-muted-foreground", className)}>
      <Info className="mt-px size-3.5 shrink-0 text-primary" aria-hidden />
      <span>
        Your role at {held.name} ({held.roleName}) does not include {DOING[permission]}.
      </span>
    </p>
  );
}
