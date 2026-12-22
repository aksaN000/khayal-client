"use client";

import { Brush } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useLoginGate } from "@/components/community/useLoginGate";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { chatWindowsFit, openChat } from "@/lib/chat-dock";
import { useVoice } from "@/lib/identity";
import { messagesPath, newClientId, refreshUnread } from "@/lib/messages";
import { sendJson } from "@/lib/use-api";
import { inboxFor } from "@/lib/workspace";

// A short brief that arrives as the first message, so the artist has what they need to answer.
export default function CommissionButton({ userId, name, note }: { userId: string; name: string; note: string }) {
  const router = useRouter();
  const { requireLogin } = useLoginGate();
  const as = useVoice("messages")?._id ?? null;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [brief, setBrief] = useState({ what: "", size: "", budget: "", when: "" });
  const first = name.split(" ")[0];

  const send = async () => {
    if (brief.what.trim().length < 10) {
      toast.error("Say a little more about what you would like");
      return;
    }
    const lines = [
      "Custom piece request",
      `What I would like: ${brief.what.trim()}`,
      brief.size.trim() && `Size: ${brief.size.trim()}`,
      brief.budget.trim() && `Budget: ${brief.budget.trim()} taka`,
      brief.when && `Needed by: ${new Date(brief.when).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "long", year: "numeric" })}`,
    ].filter(Boolean);
    setBusy(true);
    try {
      const result = await sendJson<{ conversationId: string }>(`/messages/with/${userId}`, "POST", { text: lines.join("\n"), clientId: newClientId(), commission: true }, as ?? "");
      toast.success(`Sent to ${first}. Their answer will arrive in your messages.`);
      setOpen(false);
      refreshUnread();
      if (chatWindowsFit()) openChat({ conversation: result.conversationId }, as);
      else router.push(messagesPath({ conversation: result.conversationId }, inboxFor(as)));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const set = (key: keyof typeof brief) => (event: { target: { value: string } }) => setBrief((b) => ({ ...b, [key]: event.target.value }));

  return (
    <>
      <Button type="button" variant="outline" className="h-11 rounded-full px-5 text-base" onClick={() => requireLogin() && setOpen(true)}>
        <Brush className="size-4" aria-hidden /> Ask for a custom piece
      </Button>
      <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ask {first} for a custom piece</DialogTitle>
            <DialogDescription>
              Something new, made just for you. Describe it here and {first} will answer in your messages. When it is finished, {first} offers it to you there and you collect it like any work on Khayal, with the same protections. You pay nothing until then.
              {note ? <span className="mt-2 block font-medium text-foreground">{note}</span> : null}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="brief-what">What would you like?</Label>
              <Textarea id="brief-what" rows={4} value={brief.what} onChange={set("what")} maxLength={1200} placeholder="The subject, the feeling, where it will hang, colours you love." />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="brief-size">Size</Label>
                <Input id="brief-size" value={brief.size} onChange={set("size")} maxLength={60} placeholder="About A4" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="brief-budget">Budget (taka)</Label>
                <Input id="brief-budget" inputMode="numeric" value={brief.budget} onChange={set("budget")} maxLength={20} placeholder="8,000" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="brief-when">Needed by</Label>
                <Input id="brief-when" type="date" value={brief.when} onChange={set("when")} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Agree the details together in messages. Never pay outside Khayal; the finished piece is paid through checkout.</p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" className="rounded-full" onClick={() => setOpen(false)} disabled={busy}>
                Cancel
              </Button>
              <Button type="button" className="rounded-full" onClick={send} disabled={busy}>
                {busy ? "Sending..." : "Send the request"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
