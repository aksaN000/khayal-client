"use client";

import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLoginGate } from "@/components/community/useLoginGate";
import { chatWindowsFit, openChat } from "@/lib/chat-dock";
import { useVoice } from "@/lib/identity";
import { messagesPath } from "@/lib/messages";
import { useMyStudios } from "@/lib/studio";
import { cn } from "@/lib/utils";
import { inboxFor } from "@/lib/workspace";

export default function MessageButton({ userId, workId, label = "Message", className }: { userId: string; workId?: string; label?: string; className?: string }) {
  const router = useRouter();
  const { requireLogin, userId: me, session } = useLoginGate();
  const studios = useMyStudios(Boolean(me));
  const as = useVoice("messages")?._id ?? null;
  if (me === userId || studios?.some((studio) => studio._id === userId) || (session?.user as { role?: string } | undefined)?.role === "admin") return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (!requireLogin()) return;
        if (chatWindowsFit()) openChat({ person: userId, work: workId }, as);
        else router.push(messagesPath({ person: userId, work: workId }, inboxFor(as)));
      }}
      className={cn("flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border bg-background px-5 font-semibold transition-colors hover:bg-soft", className)}
    >
      <MessageCircle className="size-4" aria-hidden /> {label}
    </button>
  );
}
