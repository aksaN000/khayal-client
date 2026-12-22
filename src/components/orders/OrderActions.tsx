"use client";

import { Check, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ArtworkImagesField from "@/components/forms/ArtworkImagesField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ListingImage } from "@/lib/listing";
import { taka } from "@/lib/listing";
import type { Order } from "@/lib/order";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export type ActionKind = "ship" | "deliver" | "cancel" | "review" | "problem" | "reply" | "refund" | "decide";

const COURIERS = ["Pathao", "RedX", "Steadfast", "Paperfly", "Sundarban Courier", "eCourier"];

function Shell({
  open,
  onClose,
  title,
  description,
  children,
  confirm,
  busy,
  valid,
  onConfirm,
  danger,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children?: React.ReactNode;
  confirm: string;
  busy: boolean;
  valid: boolean;
  onConfirm: () => void;
  danger?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children && <div className="flex flex-col gap-4">{children}</div>}
        <DialogFooter>
          <Button variant="ghost" className="rounded-full" onClick={onClose} disabled={busy}>
            Not now
          </Button>
          <Button className={cn("rounded-full", danger && "bg-destructive text-white hover:bg-destructive/90")} disabled={!valid || busy} onClick={onConfirm}>
            {busy ? "Saving..." : confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Hint({ children, error }: { children: React.ReactNode; error?: boolean }) {
  return <p className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>{children}</p>;
}

export default function OrderActionDialog({ order, kind, onClose, onDone }: { order: Order; kind: ActionKind | null; onClose: () => void; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [courier, setCourier] = useState("Pathao");
  const [otherCourier, setOtherCourier] = useState("");
  const [tracking, setTracking] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<ListingImage[]>([]);
  const [outcome, setOutcome] = useState<"full" | "partial" | "none">("partial");
  const [amount, setAmount] = useState("");

  const remaining = order.amount - order.refundedAmount;
  const close = () => {
    setText("");
    setRating(0);
    setPhotos([]);
    setAmount("");
    setTracking("");
    onClose();
  };

  const run = async (path: string, method: "POST" | "PATCH", body: unknown, success: string) => {
    setBusy(true);
    try {
      await sendJson(path, method, body);
      toast.success(success);
      onDone();
      close();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const base = `/orders/${order._id}`;
  const party = order.seller.businessName ? "studio" : "artist";
  const textOk = (min: number) => text.trim().length >= min;
  const amountNumber = Number(amount);
  const amountOk = Number.isInteger(amountNumber) && amountNumber > 0 && amountNumber <= remaining;

  if (kind === "ship") {
    const name = courier === "Other" ? otherCourier.trim() : courier;
    return (
      <Shell
        open
        onClose={close}
        title="Mark as shipped"
        description="Pack the work with corner guards, hand it to the courier, then tell the buyer how it is travelling."
        confirm="Mark shipped"
        busy={busy}
        valid={name.length >= 2 && photos.length > 0}
        onConfirm={() => run(`${base}/ship`, "PATCH", { courier: name, trackingNote: tracking.trim(), parcelPhotos: photos.map((p) => p.url) }, "Marked as shipped. The buyer has been told.")}
      >
        <div className="flex flex-col gap-2">
          <Label>Courier</Label>
          <div className="flex flex-wrap gap-2">
            {[...COURIERS, "Other"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCourier(option)}
                className={cn("rounded-full border px-3 py-1.5 text-sm", courier === option ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
              >
                {option}
              </button>
            ))}
          </div>
          {courier === "Other" && <Input value={otherCourier} onChange={(e) => setOtherCourier(e.target.value)} placeholder="Courier name" aria-label="Courier name" />}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="tracking">Tracking number or note (optional)</Label>
          <Input id="tracking" value={tracking} maxLength={200} onChange={(e) => setTracking(e.target.value)} placeholder="Consignment PT-48213, expected in 2 days" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Photo of the packed parcel</Label>
          <ArtworkImagesField cover={false} value={photos} onChange={(next) => setPhotos(next.slice(0, 3))} max={3} hint="1 to 3 photos of the work wrapped and boxed. The buyer sees them with the order." />
        </div>
      </Shell>
    );
  }

  if (kind === "deliver") {
    return (
      <Shell
        open
        onClose={close}
        title="Did the work arrive?"
        description={`Confirm only once “${order.listing.title}” is in your hands. You will still have 48 hours to report a problem, and you can then review the ${party}.`}
        confirm="Yes, it arrived"
        busy={busy}
        valid
        onConfirm={() => run(`${base}/deliver`, "PATCH", undefined, `Thank you for confirming. You can now review the ${party}.`)}
      />
    );
  }

  if (kind === "cancel") {
    return (
      <Shell
        open
        onClose={close}
        title="Cancel this order?"
        description={`The ${party} has not shipped it yet, so you get the full ${taka(order.amount)} back through the same payment method, and the work becomes available to others.`}
        confirm="Cancel and refund"
        danger
        busy={busy}
        valid
        onConfirm={() => run(`${base}/cancel`, "PATCH", undefined, "The order was cancelled and fully refunded.")}
      />
    );
  }

  if (kind === "review") {
    return (
      <Shell
        open
        onClose={close}
        title={`Review ${order.seller.businessName ?? order.seller.name}`}
        description={`Your review appears on the ${party === "studio" ? "studio page" : "artist's profile"} and helps other collectors. One review per order.`}
        confirm="Post review"
        busy={busy}
        valid={rating > 0 && textOk(10)}
        onConfirm={() => run("/reviews", "POST", { orderId: order._id, rating, comment: text.trim() }, `Thank you. Your review is on the ${party === "studio" ? "studio page" : "artist's profile"}.`)}
      >
        <div className="flex flex-col gap-2">
          <Label>Your rating</Label>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} star${value === 1 ? "" : "s"}`} onClick={() => setRating(value)} className="p-1">
                <Star className={cn("size-7", value <= rating ? "fill-primary text-primary" : "text-muted-foreground")} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="review">What was it like?</Label>
          <Textarea id="review" rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={`How it looks in person, the packing, talking with the ${party}...`} />
          <Hint error={text.length > 0 && !textOk(10)}>At least 10 characters.</Hint>
        </div>
      </Shell>
    );
  }

  if (kind === "problem") {
    return (
      <Shell
        open
        onClose={close}
        title="Report a problem"
        description={`Tell us what is wrong and add photos. The ${party} can reply, and our team decides on a full, partial or no refund within 2 days.`}
        confirm="Send report"
        danger
        busy={busy}
        valid={textOk(15) && photos.length > 0}
        onConfirm={() => run(`${base}/problem`, "POST", { reason: text.trim(), photos: photos.map((p) => p.url) }, `Problem reported. The ${party} can reply, and our team will decide.`)}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="reason">What is wrong?</Label>
          <Textarea id="reason" rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="The glass arrived cracked in the top left corner..." />
          <Hint error={text.length > 0 && !textOk(15)}>At least 15 characters.</Hint>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Photos of the problem</Label>
          <ArtworkImagesField value={photos} onChange={(next) => setPhotos(next.slice(0, 5))} max={5} hint="1 to 5 clear photos of the damage or the difference, and of the packaging." />
        </div>
      </Shell>
    );
  }

  if (kind === "reply") {
    return (
      <Shell
        open
        onClose={close}
        title="Reply to the buyer's report"
        description="Explain what happened and what you offer. Both the buyer and our team see your reply before we decide."
        confirm="Send reply"
        busy={busy}
        valid={textOk(5)}
        onConfirm={() => run(`${base}/problem/reply`, "PATCH", { reply: text.trim() }, "Your reply was added.")}
      >
        <Textarea rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your reply" placeholder="I am sorry it arrived this way. I can send new glass, or..." />
      </Shell>
    );
  }

  if (kind === "refund") {
    return (
      <Shell
        open
        onClose={close}
        title="Refund this order"
        description={`Sent through ${order.method === "stripe" ? "Stripe" : "SSLCommerz"}, the gateway that took the payment. Up to ${taka(remaining)} can still be refunded.`}
        confirm="Send refund"
        danger
        busy={busy}
        valid={textOk(10) && (amount === "" || amountOk)}
        onConfirm={() => run(`${base}/refund`, "PATCH", { ...(amount ? { amount: amountNumber } : {}), note: text.trim() }, "The refund was sent.")}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="amount">Amount in taka</Label>
          <Input id="amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} placeholder={`Leave empty for the full ${taka(remaining)}`} />
          {amount !== "" && !amountOk && <Hint error>Enter a whole number up to {remaining}.</Hint>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="note">Reason (both sides see it)</Label>
          <Textarea id="note" rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
          <Hint error={text.length > 0 && !textOk(10)}>At least 10 characters.</Hint>
        </div>
      </Shell>
    );
  }

  if (kind === "decide") {
    return (
      <Shell
        open
        onClose={close}
        title="Decide on the problem"
        description={`Read the buyer's report${order.problem?.photos?.length ? ", the photos" : " (no photos were attached)"} and the ${party}'s reply. Your note is shown to both sides.`}
        confirm="Save decision"
        busy={busy}
        valid={textOk(10) && (outcome !== "partial" || amountOk)}
        onConfirm={() =>
          run(`${base}/problem/decide`, "PATCH", { outcome, ...(outcome === "partial" ? { amount: amountNumber } : {}), note: text.trim() }, "The decision was saved and both sides were told.")
        }
      >
        <div className="flex flex-col gap-2">
          <Label id="outcome-label">Outcome</Label>
          <div role="group" aria-labelledby="outcome-label" className="grid gap-2 sm:grid-cols-3">
            {(
              [
                ["full", `Full refund, ${taka(remaining)}`],
                ["partial", "Partial refund"],
                ["none", "No refund"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setOutcome(value)}
                aria-pressed={outcome === value}
                className={cn("flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm", outcome === value ? "border-primary bg-primary/5 font-semibold" : "hover:bg-soft")}
              >
                {/* the chosen outcome carries a tick, so a hover or focus ring never looks like the choice */}
                {outcome === value && <Check className="size-4 text-primary" aria-hidden />}
                {label}
              </button>
            ))}
          </div>
        </div>
        {outcome === "partial" && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="partial">Amount in taka</Label>
            <Input id="partial" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} placeholder={`Up to ${remaining}`} />
            {amount !== "" && !amountOk && <Hint error>Enter a whole number up to {remaining}.</Hint>}
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="decision">Note to both sides</Label>
          <Textarea id="decision" rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="The glass cracked in transit; the print itself is fine, so a partial refund covers new glass." />
          <Hint error={text.length > 0 && !textOk(10)}>At least 10 characters.</Hint>
        </div>
      </Shell>
    );
  }

  return null;
}
