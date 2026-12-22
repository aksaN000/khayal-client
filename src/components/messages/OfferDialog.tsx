"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { loadCatalog } from "@/lib/catalog";
import type { Category } from "@/lib/listing";
import { type Message, type MessagePhoto, newClientId } from "@/lib/messages";
import { apiFetch } from "@/lib/api";
import { uploadImageFull } from "@/lib/upload";
import { sendJson } from "@/lib/use-api";

const MAX_PHOTOS = 6;
const selectClass = "h-11 w-full rounded-full border border-foreground/35 bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Row({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

// The artist offers the finished custom piece inside the conversation; only this person can see and collect it.
export default function OfferDialog({
  open,
  onOpenChange,
  conversationId,
  personName,
  actAs,
  onOffered,
  messages = [],
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversationId: string;
  personName: string;
  actAs?: string;
  onOffered: (message: Message) => void;
  // the conversation so far: the brief's budget fills in the price, and an earlier offer is pointed out
  messages?: Message[];
}) {
  const first = personName.split(" ")[0];
  const [categories, setCategories] = useState<Category[]>([]);
  const [photos, setPhotos] = useState<MessagePhoto[]>([]);
  const [uploading, setUploading] = useState(0);
  const [busy, setBusy] = useState(false);
  const [piece, setPiece] = useState({ title: "", price: "", deliveryFee: "150", medium: "", widthCm: "", heightCm: "", framed: false, categoryId: "", description: "" });
  // the latest "Budget: 8,000 taka" from a custom-piece brief, as a starting price the artist can change
  const budget = [...messages].reverse().map((m) => m.text?.match(/Budget:\s*৳?\s*([\d,]+)\s*taka/i)?.[1]).find(Boolean)?.replace(/,/g, "");
  const earlier = [...messages].reverse().find((m) => m.mine && m.work && /^I made this for you/.test(m.text ?? ""));
  const [filled, setFilled] = useState(false);
  if (open && !filled && budget && !piece.price) {
    setFilled(true);
    setPiece((p) => ({ ...p, price: budget }));
  }
  const picker = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState("");
  // a pasted link is copied to the image host like an upload, so the offer never depends on someone else's page
  const addLink = async () => {
    const url = link.trim();
    if (!/^https:\/\/\S+$/i.test(url)) return toast.error("Paste a full image link that starts with https://");
    setLink("");
    setUploading((n) => n + 1);
    try {
      const saved = await apiFetch<{ url: string; thumb: string }>("/uploads/image", { method: "POST", body: JSON.stringify({ image: url }) });
      setPhotos((list) => (list.length < MAX_PHOTOS ? [...list, { url: saved.url, thumb: saved.thumb }] : list));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setUploading((n) => n - 1);
    }
  };
  // kept until the offer goes through, so trying again after a lost reply never makes a second piece
  const attempt = useRef<string | null>(null);

  useEffect(() => {
    if (open) loadCatalog().then((catalog) => setCategories(catalog.categories));
  }, [open]);

  const set = (key: keyof typeof piece) => (event: { target: { value: string } }) => setPiece((p) => ({ ...p, [key]: event.target.value }));

  const addPhotos = async (files: FileList | null) => {
    const chosen = [...(files ?? [])].slice(0, MAX_PHOTOS - photos.length);
    setUploading((n) => n + chosen.length);
    await Promise.all(
      chosen.map((file) =>
        uploadImageFull(file)
          .then((photo) => setPhotos((list) => [...list, { url: photo.url, thumb: photo.thumb }].slice(0, MAX_PHOTOS)))
          .catch((error: Error) => toast.error(error.message))
          .finally(() => setUploading((n) => n - 1)),
      ),
    );
  };

  const offer = async () => {
    setBusy(true);
    attempt.current ??= newClientId();
    try {
      const result = await sendJson<{ listingId: string; message: Message }>(
        `/messages/${conversationId}/offer`,
        "POST",
        {
          title: piece.title,
          description: piece.description,
          price: Number(piece.price),
          deliveryFee: Number(piece.deliveryFee || 0),
          medium: piece.medium,
          widthCm: Number(piece.widthCm),
          heightCm: Number(piece.heightCm),
          framed: piece.framed,
          categoryId: piece.categoryId,
          images: photos,
          clientId: attempt.current,
        },
        actAs,
      );
      toast.success(`Offered to ${first}. It is kept for them alone.`);
      onOffered(result.message);
      attempt.current = null;
      setPhotos([]);
      setPiece({ title: "", price: "", deliveryFee: "150", medium: "", widthCm: "", heightCm: "", framed: false, categoryId: "", description: "" });
      onOpenChange(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Offer the finished piece to {first}</DialogTitle>
          <DialogDescription>
            For a piece you made for {first}, at the price you agreed. It is not listed anywhere: only {first} can see it and collect it through checkout, with the usual protections, and it ships within 5 days of payment.
          </DialogDescription>
        </DialogHeader>
        {earlier?.work && (
          <p className="rounded-xl bg-soft px-4 py-3 text-sm">
            You already offered “{earlier.work.title}” in this conversation. Offering again adds a second piece; to replace the first, unsend its message.
          </p>
        )}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {photos.map((photo) => (
              <span key={photo.url} className="relative size-20 overflow-hidden rounded-lg bg-soft">
                <Image src={photo.thumb} alt="" fill sizes="80px" className="object-cover" />
                <button type="button" onClick={() => setPhotos((list) => list.filter((p) => p.url !== photo.url))} className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-background/90" aria-label="Remove the photo">
                  <X className="size-3" />
                </button>
              </span>
            ))}
            {Array.from({ length: uploading }).map((_, index) => (
              <span key={index} className="flex size-20 items-center justify-center rounded-lg bg-soft">
                <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Uploading" />
              </span>
            ))}
            {photos.length + uploading < MAX_PHOTOS && (
              <button type="button" onClick={() => picker.current?.click()} className="flex size-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-xs text-muted-foreground hover:bg-soft">
                <ImagePlus className="size-5" aria-hidden /> Photos
              </button>
            )}
            <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(event) => void addPhotos(event.target.files).finally(() => (event.target.value = ""))} />
          </div>
          {photos.length + uploading < MAX_PHOTOS && (
            <div className="flex gap-2">
              <Input
                value={link}
                onChange={(event) => setLink(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addLink();
                  }
                }}
                placeholder="Or paste a photo link"
                aria-label="Photo link"
              />
              <Button type="button" variant="outline" className="shrink-0 rounded-full" onClick={addLink}>
                Add link
              </Button>
            </div>
          )}
          <Row id="offer-title" label="Title">
            <Input id="offer-title" value={piece.title} onChange={set("title")} maxLength={100} />
          </Row>
          <div className="grid grid-cols-2 gap-4">
            <Row id="offer-price" label={budget && piece.price === budget ? "Agreed price (৳), from the brief's budget" : "Agreed price (৳)"}>
              <Input id="offer-price" inputMode="numeric" value={piece.price} onChange={set("price")} />
            </Row>
            <Row id="offer-delivery" label="Delivery (৳)">
              <Input id="offer-delivery" inputMode="numeric" value={piece.deliveryFee} onChange={set("deliveryFee")} />
            </Row>
          </div>
          <Row id="offer-medium" label="Medium">
            <Input id="offer-medium" value={piece.medium} onChange={set("medium")} placeholder="Watercolour on cotton paper" maxLength={80} />
          </Row>
          <div className="grid grid-cols-3 gap-4">
            <Row id="offer-width" label="Width (cm)">
              <Input id="offer-width" inputMode="decimal" value={piece.widthCm} onChange={set("widthCm")} />
            </Row>
            <Row id="offer-height" label="Height (cm)">
              <Input id="offer-height" inputMode="decimal" value={piece.heightCm} onChange={set("heightCm")} />
            </Row>
            <label className="flex items-center gap-2 self-end pb-2 text-sm">
              <Switch checked={piece.framed} onCheckedChange={(framed) => setPiece((p) => ({ ...p, framed }))} /> Framed
            </label>
          </div>
          <Row id="offer-category" label="Category">
            <select id="offer-category" className={selectClass} value={piece.categoryId} onChange={set("categoryId")}>
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Row>
          <Row id="offer-note" label={`A note for ${first} (optional)`}>
            <Textarea id="offer-note" rows={3} value={piece.description} onChange={set("description")} maxLength={1000} placeholder="How you made it, the paper, anything to know about caring for it." />
          </Row>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" className="rounded-full" onClick={() => onOpenChange(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="button" className="rounded-full" onClick={offer} disabled={busy || uploading > 0 || photos.length === 0}>
              {busy ? "Offering..." : `Offer to ${first}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
