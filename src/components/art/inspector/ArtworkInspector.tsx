"use client";

import { Check, ChevronLeft, ChevronRight, Copy, Keyboard, Maximize, Minimize, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ListingImage } from "@/lib/listing";
import { cn } from "@/lib/utils";
import DetailView from "./DetailView";
import { LIGHTS, type LightKey } from "./light";
import { describe, extractPalette, mix, readable, type Swatch } from "./palette";
import WallView, { WALLS } from "./WallView";

export type InspectorWork = {
  title: string;
  artist: string;
  widthCm: number;
  heightCm: number;
  framed: boolean;
  medium: string;
};

export type Tab = "detail" | "wall" | "colours";

const TABS: { key: Tab; label: string }[] = [
  { key: "detail", label: "Detail" },
  { key: "wall", label: "On a wall" },
  { key: "colours", label: "Colours" },
];

const SHORTCUTS = [
  ["Scroll or pinch", "Zoom"],
  ["Drag", "Move around when zoomed"],
  ["Double-click", "Zoom in, or back to fit"],
  ["+ and −", "Zoom in and out"],
  ["0", "Fit the whole work"],
  ["Arrow keys", "Move, or change photo at fit"],
  ["L", "Magnifier on or off"],
  ["F", "Full screen"],
  ["Esc", "Close"],
];

const aspectOf = (image: ListingImage, fallback: number) => (image.width && image.height ? image.width / image.height : fallback);

export default function ArtworkInspector({
  open,
  onOpenChange,
  images,
  index,
  onIndexChange,
  work,
  tab,
  onTabChange: setTab,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: ListingImage[];
  index: number;
  onIndexChange: (index: number) => void;
  work: InspectorWork;
  tab: Tab;
  onTabChange: (tab: Tab) => void;
}) {
  const [light, setLight] = useState<LightKey>("gallery");
  const [loupe, setLoupe] = useState(false);
  const [wall, setWall] = useState(WALLS[0].hex);
  const [palette, setPalette] = useState<{ src: string; swatches: Swatch[] | null; failed: boolean } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);

  const image = images[index] ?? images[0];
  const thumb = image.thumb ?? image.url;
  const aspect = aspectOf(image, work.widthCm / work.heightCm);
  const step = (direction: 1 | -1) => onIndexChange((index + direction + images.length) % images.length);

  useEffect(() => {
    if (!open || palette?.src === thumb) return;
    let active = true;
    extractPalette(thumb)
      .then((swatches) => active && setPalette({ src: thumb, swatches, failed: false }))
      .catch(() => active && setPalette({ src: thumb, swatches: null, failed: true }));
    return () => {
      active = false;
    };
  }, [open, thumb, palette?.src]);

  useEffect(() => {
    const onChange = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => null);
    else shellRef.current?.requestFullscreen().catch(() => toast.info("Full screen is not available in this browser"));
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => null);
        else shellRef.current?.requestFullscreen().catch(() => null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const swatches = palette?.src === thumb ? palette.swatches : null;
  const extraWalls = (swatches ?? []).slice(0, 2).map((swatch, i) => ({ label: `From the work ${i + 1}`, hex: mix(swatch.hex, "#F4EFE6", 0.55) }));

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      setTimeout(() => setCopied((current) => (current === hex ? null : current)), 1500);
    } catch {
      toast.error("Copy is not available here");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[100svh] w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-mat p-0 ring-0 sm:max-w-none"
        aria-describedby="inspector-help"
      >
        <div ref={shellRef} className="flex size-full min-h-0 flex-col bg-mat">
          <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-background/95 px-4 py-2.5">
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate font-display text-xl italic font-normal">{work.title}</DialogTitle>
              <DialogDescription id="inspector-help" className="truncate text-xs text-muted-foreground">
                {work.artist} · {work.widthCm} × {work.heightCm} cm · {work.medium}
              </DialogDescription>
            </div>

            <div className="order-3 flex w-full justify-center sm:order-none sm:w-auto" role="tablist" aria-label="Ways to look">
              <div className="flex rounded-full bg-soft p-1">
                {TABS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.key}
                    onClick={() => setTab(item.key)}
                    className={cn("rounded-full px-4 py-1.5 text-sm transition-colors", tab === item.key ? "bg-background font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground")}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1">
              {tab !== "colours" && (
                <select
                  value={light}
                  onChange={(event) => setLight(event.target.value as LightKey)}
                  aria-label="Light"
                  className="h-9 rounded-full border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {LIGHTS.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label} light
                    </option>
                  ))}
                </select>
              )}
              <Popover>
                <PopoverTrigger className="hidden size-9 items-center justify-center rounded-full hover:bg-soft sm:flex" aria-label="Keyboard shortcuts">
                  <Keyboard className="size-4.5" />
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72">
                  <p className="mb-2 text-sm font-semibold">Looking closer</p>
                  <dl className="flex flex-col gap-1.5 text-sm">
                    {SHORTCUTS.map(([keys, action]) => (
                      <div key={keys} className="flex justify-between gap-3">
                        <dt className="font-mono text-xs">{keys}</dt>
                        <dd className="text-right text-muted-foreground">{action}</dd>
                      </div>
                    ))}
                  </dl>
                </PopoverContent>
              </Popover>
              <button type="button" onClick={toggleFull} aria-label={full ? "Leave full screen" : "Full screen"} className="hidden size-9 items-center justify-center rounded-full hover:bg-soft sm:flex">
                {full ? <Minimize className="size-4.5" /> : <Maximize className="size-4.5" />}
              </button>
              <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="flex size-9 items-center justify-center rounded-full hover:bg-soft">
                <X className="size-5" />
              </button>
            </div>
          </header>

          <div className="relative min-h-0 flex-1">
            {tab === "detail" && (
              <>
                <DetailView
                  key={image.url}
                  src={image.url}
                  zoomSrc={image.zoom}
                  thumb={thumb}
                  alt={image.alt ?? work.title}
                  aspect={aspect}
                  light={light}
                  loupe={loupe}
                  onLoupeChange={setLoupe}
                  onNavigate={images.length > 1 ? step : undefined}
                />
                {images.length > 1 && (
                  <>
                    <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow">
                      <ChevronLeft className="size-5" />
                    </button>
                    <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow">
                      <ChevronRight className="size-5" />
                    </button>
                    <span className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-background/90 px-3 py-1 text-xs">
                      Photo {index + 1} of {images.length}
                    </span>
                  </>
                )}
              </>
            )}

            {tab === "wall" && (
              <WallView
                src={image.url}
                alt={image.alt ?? work.title}
                widthCm={work.widthCm}
                heightCm={work.heightCm}
                framed={work.framed}
                aspect={aspectOf(images[0], work.widthCm / work.heightCm)}
                light={light}
                wall={wall}
                onWallChange={setWall}
                extraWalls={extraWalls}
              />
            )}

            {tab === "colours" && (
              <div className="h-full overflow-y-auto">
                <div className="mx-auto grid max-w-5xl gap-8 p-5 sm:p-10 lg:grid-cols-[minmax(0,320px)_1fr]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb} alt={work.title} className="mx-auto max-h-[60svh] w-full object-contain shadow-[0_20px_50px_rgb(0_0_0/0.25)]" />
                  <div className="flex flex-col gap-6">
                    <div>
                      <h3 className="font-sans text-base font-semibold">The colours in this work</h3>
                      <p className="mt-1 text-sm text-muted-foreground">Measured from the photo, largest areas first. Screens and light change how colours look, so treat these as a guide.</p>
                    </div>
                    {!swatches && !palette?.failed && <div className="h-40 animate-pulse rounded-lg bg-soft" />}
                    {palette?.failed && palette.src === thumb && <p className="rounded-lg bg-soft p-4 text-sm text-muted-foreground">The colours of this photo cannot be measured in the browser.</p>}
                    {swatches && (
                      <>
                        <div className="flex h-12 overflow-hidden rounded-lg" aria-hidden>
                          {swatches.map((swatch) => (
                            <span key={swatch.hex} style={{ background: swatch.hex, flexGrow: swatch.share }} />
                          ))}
                        </div>
                        <ul className="grid gap-3 sm:grid-cols-2">
                          {swatches.map((swatch) => (
                            <li key={swatch.hex} className="flex items-center gap-3 rounded-xl border bg-background p-3">
                              <span className="flex size-14 shrink-0 items-end justify-end rounded-lg p-1 text-[10px] font-semibold" style={{ background: swatch.hex, color: readable(swatch.hex) }}>
                                {Math.round(swatch.share * 100)}%
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block font-semibold">{describe(swatch.rgb)}</span>
                                <span className="block font-mono text-xs text-muted-foreground">
                                  {swatch.hex} · rgb({swatch.rgb.join(", ")})
                                </span>
                                <span className="mt-1.5 flex gap-1.5">
                                  <button type="button" onClick={() => copy(swatch.hex)} className="flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs hover:bg-soft">
                                    {copied === swatch.hex ? <Check className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
                                    {copied === swatch.hex ? "Copied" : "Copy"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setWall(mix(swatch.hex, "#F4EFE6", 0.55));
                                      setTab("wall");
                                    }}
                                    className="rounded-full border px-2.5 py-1 text-xs hover:bg-soft"
                                  >
                                    Try as wall colour
                                  </button>
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
