"use client";

import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import type { ListingImage } from "@/lib/listing";
import { uploadImageFull } from "@/lib/upload";

export default function ArtworkImagesField({ value, onChange, max = 8, hint, cover = true }: { value: ListingImage[]; onChange: (next: ListingImage[]) => void; max?: number; hint?: string; cover?: boolean }) {
  const id = useId();
  const [uploading, setUploading] = useState(0);
  const [link, setLink] = useState("");
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = max - latest.current.length;
    const chosen = Array.from(files).slice(0, room);
    if (files.length > room) toast.info(`You can add ${max} photos in total`);
    setUploading((n) => n + chosen.length);
    for (const file of chosen) {
      try {
        const uploaded = await uploadImageFull(file);
        onChange([...latest.current, uploaded]);
      } catch (error) {
        toast.error((error as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const addLink = () => {
    const url = link.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      toast.error("Paste a full image link starting with http or https");
      return;
    }
    if (value.some((image) => image.url === url)) {
      toast.error("That photo is already added");
      return;
    }
    if (value.length >= max) {
      toast.error(`You can add ${max} photos in total`);
      return;
    }
    onChange([...value, { url, thumb: url }]);
    setLink("");
  };

  const move = (index: number, step: number) => {
    const next = [...value];
    const [item] = next.splice(index, 1);
    next.splice(index + step, 0, item);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {value.map((image, index) => (
          <div key={image.url} className="group relative aspect-square bg-mat p-2">
            <span className="relative block size-full">
              <Image src={image.thumb ?? image.url} alt="" fill sizes="160px" className="object-contain" />
            </span>
            {cover && index === 0 && <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-semibold">Cover</span>}
            <span className="absolute inset-x-2 bottom-2 flex justify-between opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
              <span className="flex gap-1">
                {index > 0 && (
                  <button type="button" onClick={() => move(index, -1)} aria-label="Move earlier" className="flex size-7 items-center justify-center rounded-full bg-background/90">
                    <ArrowLeft className="size-3.5" />
                  </button>
                )}
                {index < value.length - 1 && (
                  <button type="button" onClick={() => move(index, 1)} aria-label="Move later" className="flex size-7 items-center justify-center rounded-full bg-background/90">
                    <ArrowRight className="size-3.5" />
                  </button>
                )}
              </span>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                aria-label="Remove photo"
                className="flex size-7 items-center justify-center rounded-full bg-background/90 text-destructive"
              >
                <X className="size-3.5" />
              </button>
            </span>
          </div>
        ))}
        {Array.from({ length: uploading }, (_, i) => (
          <div key={`up-${i}`} className="flex aspect-square items-center justify-center bg-mat">
            <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Uploading" />
          </div>
        ))}
        {value.length + uploading < max && (
          <label
            htmlFor={id}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 border border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ImagePlus className="size-5" aria-hidden />
            Add photos
            <input
              id={id}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="sr-only"
              onChange={(event) => {
                void addFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      <div className="flex gap-2">
        <span className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="url"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addLink();
              }
            }}
            placeholder="Or paste an image link"
            aria-label="Image link"
            className="h-11 w-full rounded-full border border-foreground/35 bg-background pl-10 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </span>
        <button type="button" onClick={addLink} className="h-11 rounded-full border px-5 text-sm font-semibold hover:bg-soft">
          Add link
        </button>
      </div>
      <p className="text-xs text-muted-foreground">{hint ?? `The first photo is the cover. Photograph the work straight on, in daylight, without glare. Up to ${max} photos.`}</p>
    </div>
  );
}
