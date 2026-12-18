"use client";

import { Frame, Maximize2, Palette, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { ListingImage } from "@/lib/listing";
import { cn } from "@/lib/utils";
import ArtworkInspector, { type InspectorWork, type Tab } from "./inspector/ArtworkInspector";

export default function ArtworkViewer({ images, work }: { images: ListingImage[]; work: InspectorWork }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("detail");
  const show = (next: Tab) => {
    setTab(next);
    setOpen(true);
  };
  const current = images[index] ?? images[0];
  if (!current) return null;

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => show("detail")}
        className="group relative flex aspect-[4/5] w-full cursor-zoom-in items-center justify-center bg-mat p-8 sm:p-14"
        aria-label={`Look closer at ${work.title}: zoom into detail, see it on a wall to scale, and its colours`}
      >
        <span className="relative block size-full">
          <Image
            src={current.url}
            alt={current.alt ?? work.title}
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 95vw"
            className="object-contain drop-shadow-[0_30px_40px_rgb(0_0_0/0.28)]"
          />
        </span>
        <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs shadow-sm transition-transform group-hover:scale-105">
          <Maximize2 className="size-3.5" aria-hidden /> Look closer
        </span>
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {images.length > 1 ? (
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
        ) : (
          <span />
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {(
            [
              ["detail", ZoomIn, current.zoom ? "Zoom into fine detail" : "Zoom in"],
              ["wall", Frame, "See it on a wall, to scale"],
              ["colours", Palette, "Its colours"],
            ] as const
          ).map(([key, Icon, label]) => (
            <button key={key} type="button" onClick={() => show(key)} className="flex items-center gap-1.5 hover:text-foreground">
              <Icon className="size-4" aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      <ArtworkInspector open={open} onOpenChange={setOpen} images={images} index={index} onIndexChange={setIndex} work={work} tab={tab} onTabChange={setTab} />
    </div>
  );
}
