"use client";

import { FlaskConical, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { SiteState } from "@/lib/site";
import { siteChanged } from "@/lib/site-actions";
import { sendJson } from "@/lib/use-api";

const TO_LIVE = [
  "The sample artists, studios and collectors, their works, posts, shows, reviews and conversations disappear from every page, search and Rubai.",
  "The three demo accounts are switched off and their one-click logins leave the login page.",
  "The nightly sample upkeep stops: no more moving sample dates or resetting the demo accounts.",
  "Admin lists and numbers count only real people, works and orders.",
  "Sample wording leaves the footer, Contact, Terms and Image credits.",
];

const TO_DEMO = [
  "Everything sample comes back exactly as it was, and the demo logins return.",
  "Real accounts, works and orders are not touched.",
];

// One switch between the demo site and the real one. Reversible: nothing is deleted.
export default function SiteModeCard({ site }: { site: SiteState }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const live = site.mode === "live";
  const next = live ? "demo" : "live";

  const apply = async () => {
    setBusy(true);
    try {
      const result = await sendJson<{ mode: string; accounts: number }>("/site", "PATCH", { mode: next });
      toast.success(next === "live" ? `Khayal is live. ${result.accounts} sample accounts are hidden.` : `Demo is back. ${result.accounts} sample accounts are showing again.`);
      setOpen(false);
      await siteChanged();
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const Icon = live ? Globe : FlaskConical;
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 border bg-card p-5">
      <div className="flex min-w-0 items-start gap-3">
        <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0">
          <h2 className="font-sans text-base font-semibold">{live ? "Khayal is live" : "Khayal is in demo mode"}</h2>
          <p className="text-sm text-muted-foreground">
            {live ? "Only real artists, works, accounts and orders are showing." : "Sample artists, studios and the three demo accounts are showing so visitors can explore."}{" "}
            {site.testPayments ? "Payments are in test mode until live Stripe keys are set." : "Payments use live keys."}
          </p>
        </div>
      </div>
      <Button variant={live ? "outline" : "default"} className="rounded-full" onClick={() => setOpen(true)}>
        {live ? "Switch back to demo" : "Go live"}
      </Button>
      <Dialog open={open} onOpenChange={(value) => !busy && setOpen(value)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{live ? "Switch back to demo?" : "Go live?"}</DialogTitle>
            <DialogDescription>Nothing is deleted; you can switch again at any time.</DialogDescription>
          </DialogHeader>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm">
            {(live ? TO_DEMO : TO_LIVE).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {!live && site.testPayments && <p className="rounded-lg bg-soft p-3 text-sm text-muted-foreground">Payments will stay in test mode until live Stripe keys are added to the server&apos;s settings.</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className="rounded-full" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button className="rounded-full" onClick={apply} disabled={busy}>
              {busy ? "Switching..." : live ? "Switch to demo" : "Go live"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
