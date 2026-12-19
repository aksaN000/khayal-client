"use client";

import { Share2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { shareLink } from "@/components/community/PostCard";

export default function ShareLink({ title }: { title: string }) {
  const pathname = usePathname();
  return (
    <button type="button" onClick={() => shareLink(pathname, title)} className="flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold hover:bg-soft">
      <Share2 className="size-4" aria-hidden /> Share
    </button>
  );
}
