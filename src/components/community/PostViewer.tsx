"use client";

import { ChevronLeft, ChevronRight, Columns2, Image as ImageIcon, Palette, X } from "lucide-react";
import { useEffect, useState } from "react";
import DetailView from "@/components/art/inspector/DetailView";
import PaletteView, { usePalette } from "@/components/art/inspector/PaletteView";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Post } from "@/lib/community";
import { cn } from "@/lib/utils";
import CompareView from "./CompareView";

const labelOf = (post: Post, i: number) => post.images[i]?.label || `Photo ${i + 1}`;

export default function PostViewer({ post, open, index, onIndexChange, onOpenChange }: { post: Post; open: boolean; index: number; onIndexChange: (index: number) => void; onOpenChange: (open: boolean) => void }) {
  const [mode, setMode] = useState<"photo" | "compare" | "colours">("photo");
  const [pair, setPair] = useState<[number, number]>([0, Math.max(0, post.images.length - 1)]);
  const [loupe, setLoupe] = useState(false);
  const image = post.images[index] ?? post.images[0];
  const count = post.images.length;
  const step = (dir: 1 | -1) => onIndexChange((index + dir + count) % count);
  const name = post.author.businessName ?? post.author.name;
  const { swatches, failed } = usePalette(image?.thumb ?? image?.url ?? "", open && mode === "colours");

  useEffect(() => {
    if (!open || count < 2 || mode !== "photo") return;
    let startX = 0;
    const down = (event: TouchEvent) => event.touches.length === 1 && (startX = event.touches[0].clientX);
    const up = (event: TouchEvent) => {
      const dx = event.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 70 && event.changedTouches.length === 1) onIndexChange((index + (dx < 0 ? 1 : -1) + count) % count);
    };
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchend", up);
    };
  }, [open, count, mode, index, onIndexChange]);

  if (!image) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="flex h-[100svh] w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-mat p-0 ring-0 sm:max-w-none">
        <header className="flex flex-wrap items-center gap-3 border-b bg-background/95 px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate font-sans text-sm font-semibold">{name}</DialogTitle>
            <DialogDescription className="truncate text-xs text-muted-foreground">{post.caption.slice(0, 120)}</DialogDescription>
          </div>
          {(
            <div className="flex rounded-full bg-soft p-1" role="tablist" aria-label="View">
              {(
                [
                  ["photo", count > 1 ? "Photos" : "Photo", ImageIcon],
                  ...(count > 1 ? ([["compare", "Compare", Columns2]] as const) : []),
                  ["colours", "Colours", Palette],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => setMode(value)}
                  className={cn("flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm", mode === value ? "bg-background font-semibold shadow-sm" : "text-muted-foreground")}
                >
                  <Icon className="size-4" aria-hidden /> {label}
                </button>
              ))}
            </div>
          )}
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="flex size-9 items-center justify-center rounded-full hover:bg-soft">
            <X className="size-5" />
          </button>
        </header>

        <div className="relative min-h-0 flex-1">
          {mode === "photo" ? (
            <>
              <DetailView
                key={image.url}
                src={image.url}
                thumb={image.thumb ?? image.url}
                alt={image.alt ?? labelOf(post, index)}
                aspect={image.width && image.height ? image.width / image.height : 4 / 3}
                light="gallery"
                loupe={loupe}
                onLoupeChange={setLoupe}
                onNavigate={count > 1 ? step : undefined}
              />
              {count > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow">
                    <ChevronLeft className="size-5" />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow">
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
            </>
          ) : mode === "compare" ? (
            <CompareView before={post.images[pair[0]]} after={post.images[pair[1]]} beforeLabel={labelOf(post, pair[0])} afterLabel={labelOf(post, pair[1])} />
          ) : (
            <PaletteView image={image.thumb ?? image.url} alt={image.alt ?? labelOf(post, index)} swatches={swatches} failed={failed} />
          )}
        </div>

        {count > 1 && mode !== "colours" && (
          <footer className="flex items-center gap-3 overflow-x-auto border-t bg-background/95 px-4 py-3">
            {post.images.map((item, i) => {
              const inPair = pair.includes(i);
              return (
                <button
                  key={item.url + i}
                  type="button"
                  onClick={() => (mode === "photo" ? onIndexChange(i) : setPair((current) => (current[1] === i || current[0] === i ? current : [current[1], i].sort((a, b) => a - b) as [number, number])))}
                  aria-pressed={mode === "photo" ? i === index : inPair}
                  className={cn("flex shrink-0 items-center gap-2 rounded-xl border p-1.5 pr-3 text-left text-xs", (mode === "photo" ? i === index : inPair) ? "border-primary bg-primary/5" : "hover:border-foreground/30")}
                >
                  <span className="relative block size-12 overflow-hidden bg-mat">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.thumb ?? item.url} alt="" className="size-full object-contain" />
                  </span>
                  <span>
                    <span className="block font-semibold">{i + 1}</span>
                    <span className="block max-w-[9rem] truncate text-muted-foreground">{labelOf(post, i)}</span>
                  </span>
                </button>
              );
            })}
            {mode === "compare" && <span className="shrink-0 text-xs text-muted-foreground">Choose any two stages to compare.</span>}
          </footer>
        )}
      </DialogContent>
    </Dialog>
  );
}
