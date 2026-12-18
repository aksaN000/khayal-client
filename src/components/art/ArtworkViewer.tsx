"use client";

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ListingImage } from "@/lib/listing";
import { cn } from "@/lib/utils";

export default function ArtworkViewer({ images, title }: { images: ListingImage[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const current = images[index] ?? images[0];
  if (!current) return null;

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative flex aspect-[4/5] w-full cursor-zoom-in items-center justify-center bg-mat p-8 sm:p-14"
        aria-label={`Look closer at ${title}`}
      >
        <span className="relative block size-full">
          <Image
            src={current.url}
            alt={current.alt ?? title}
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 95vw"
            className="object-contain drop-shadow-[0_30px_40px_rgb(0_0_0/0.28)]"
          />
        </span>
        <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="size-3.5" aria-hidden /> Look closer
        </span>
      </button>

      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((image, i) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              className={cn("relative size-20 bg-mat p-2", i === index ? "ring-2 ring-foreground" : "opacity-70 hover:opacity-100")}
            >
              <span className="relative block size-full">
                <Image src={image.thumb ?? image.url} alt="" fill sizes="80px" className="object-contain" />
              </span>
            </button>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="h-[94svh] max-w-[96vw] border-0 bg-mat p-4 sm:max-w-[96vw] sm:p-8">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <span className="relative block size-full">
            <Image src={current.url} alt={current.alt ?? title} fill sizes="96vw" quality={90} className="object-contain" />
          </span>
          <DialogClose className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-background/90" aria-label="Close">
            <X className="size-5" />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}
