"use client";

import { Loader2, Minus, Plus, Scan, Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { type LightKey, lightOf } from "./light";

type View = { scale: number; x: number; y: number };
type Size = { w: number; h: number };

const LOUPE = 220;
const LOUPE_POWER = 2.6;

export default function DetailView({
  src,
  zoomSrc,
  thumb,
  alt,
  aspect,
  light,
  loupe,
  onLoupeChange,
  onNavigate,
}: {
  src: string;
  zoomSrc?: string;
  thumb: string;
  alt: string;
  aspect: number;
  light: LightKey;
  loupe: boolean;
  onLoupeChange: (on: boolean) => void;
  onNavigate?: (step: 1 | -1) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Size>({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ scale: 1, x: 0, y: 0 });
  const [fine, setFine] = useState<"idle" | "loading" | "ready">("idle");
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ kind: "pan" | "pinch"; start: View; x: number; y: number; dist: number } | null>(null);

  const pad = stage.w < 640 ? 12 : 40;
  const fitW = Math.max(1, Math.min(stage.w - pad * 2, (stage.h - pad * 2) * aspect));
  const fitH = fitW / aspect;
  const longest = zoomSrc ? 2400 : 1600;
  const maxScale = Math.min(6, Math.max(2, (longest * 1.3) / Math.max(fitW, fitH)));
  const shown = fine === "ready" && zoomSrc ? zoomSrc : src;

  const clamp = useCallback(
    (next: View): View => {
      const scale = Math.min(maxScale, Math.max(1, next.scale));
      const w = fitW * scale;
      const h = fitH * scale;
      const x = w <= stage.w ? (stage.w - w) / 2 : Math.min(0, Math.max(stage.w - w, next.x));
      const y = h <= stage.h ? (stage.h - h) / 2 : Math.min(0, Math.max(stage.h - h, next.y));
      return { scale, x, y };
    },
    [fitW, fitH, maxScale, stage.w, stage.h],
  );

  const reset = useCallback(() => setView(clamp({ scale: 1, x: 0, y: 0 })), [clamp]);

  const zoomAt = useCallback(
    (px: number, py: number, scale: number) =>
      setView((current) => {
        const target = Math.min(maxScale, Math.max(1, scale));
        const ratio = target / current.scale;
        return clamp({ scale: target, x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio });
      }),
    [clamp, maxScale],
  );

  const zoomBy = useCallback((factor: number) => setView((current) => {
    const target = Math.min(maxScale, Math.max(1, current.scale * factor));
    const ratio = target / current.scale;
    const px = stage.w / 2;
    const py = stage.h / 2;
    return clamp({ scale: target, x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio });
  }), [clamp, maxScale, stage.w, stage.h]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setStage({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const [fitKey, setFitKey] = useState("");
  const key = `${src}|${stage.w}|${stage.h}`;
  if (fitKey !== key && stage.w > 0) {
    setFitKey(key);
    setView(clamp({ scale: 1, x: 0, y: 0 }));
  }

  const started = useRef(false);
  useEffect(() => {
    if (!zoomSrc || started.current || (view.scale < 1.15 && !loupe)) return;
    started.current = true;
    const image = new Image();
    image.onload = () => setFine("ready");
    image.onerror = () => {
      started.current = false;
      setFine("idle");
    };
    image.src = zoomSrc;
    queueMicrotask(() => setFine((current) => (current === "ready" ? current : "loading")));
  }, [zoomSrc, view.scale, loupe]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      setView((current) => {
        const target = Math.min(maxScale, Math.max(1, current.scale * Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0018))));
        const ratio = target / current.scale;
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        return clamp({ scale: target, x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio });
      });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [clamp, maxScale]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const step = 80;
      if (event.key === "+" || event.key === "=") zoomBy(1.4);
      else if (event.key === "-" || event.key === "_") zoomBy(1 / 1.4);
      else if (event.key === "0") reset();
      else if (event.key.toLowerCase() === "l") onLoupeChange(!loupe);
      else if (event.key.startsWith("Arrow")) {
        if (view.scale <= 1.01 && onNavigate && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          onNavigate(event.key === "ArrowRight" ? 1 : -1);
          return;
        }
        const dx = event.key === "ArrowLeft" ? step : event.key === "ArrowRight" ? -step : 0;
        const dy = event.key === "ArrowUp" ? step : event.key === "ArrowDown" ? -step : 0;
        setView((current) => clamp({ ...current, x: current.x + dx, y: current.y + dy }));
      } else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomBy, reset, clamp, loupe, onLoupeChange, onNavigate, view.scale]);

  const filter = lightOf(light);
  const w = fitW * view.scale;
  const h = fitH * view.scale;
  const onImage = Boolean(lens && lens.x >= view.x && lens.x <= view.x + w && lens.y >= view.y && lens.y <= view.y + h);
  const navW = 132;
  const navH = navW / aspect;
  const zoomed = view.scale > 1.01;

  const local = (event: React.PointerEvent | React.MouseEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onPointerDown = (event: React.PointerEvent) => {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, local(event));
    const points = [...pointers.current.values()];
    if (points.length === 2) {
      const [a, b] = points;
      gesture.current = { kind: "pinch", start: view, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, dist: Math.hypot(a.x - b.x, a.y - b.y) };
    } else if (points.length === 1) {
      gesture.current = { kind: "pan", start: view, x: points[0].x, y: points[0].y, dist: 0 };
    }
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const point = local(event);
    if (loupe && event.pointerType === "mouse") setLens(point);
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, point);
    const g = gesture.current;
    if (!g) return;
    const points = [...pointers.current.values()];
    if (g.kind === "pinch" && points.length === 2) {
      const [a, b] = points;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const target = Math.min(maxScale, Math.max(1, (g.start.scale * dist) / g.dist));
      const ratio = target / g.start.scale;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      setView(clamp({ scale: target, x: mx - (g.x - g.start.x) * ratio, y: my - (g.y - g.start.y) * ratio }));
    } else if (g.kind === "pan" && view.scale > 1.001) {
      setView(clamp({ ...g.start, x: g.start.x + point.x - g.x, y: g.start.y + point.y - g.y }));
    }
  };

  const onPointerUp = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId);
    const points = [...pointers.current.values()];
    gesture.current = points.length === 1 ? { kind: "pan", start: view, x: points[0].x, y: points[0].y, dist: 0 } : null;
  };

  const onDoubleClick = (event: React.MouseEvent) => {
    const point = local(event);
    if (view.scale > 1.05) reset();
    else zoomAt(point.x, point.y, Math.min(maxScale, 2.5));
  };


  const navigateTo = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / navW;
    const ny = (event.clientY - rect.top) / navH;
    setView((current) => clamp({ ...current, x: stage.w / 2 - nx * fitW * current.scale, y: stage.h / 2 - ny * fitH * current.scale }));
  };

  return (
    <div className="relative flex h-full flex-col">
      <div
        ref={stageRef}
        className={cn("relative min-h-0 flex-1 touch-none select-none overflow-hidden", loupe ? (onImage ? "cursor-none" : "cursor-crosshair") : zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setLens(null)}
        onDoubleClick={onDoubleClick}
        role="img"
        aria-label={`${alt}. Scroll or pinch to zoom, drag to move, double-click to zoom in or out.`}
      >
        <div className="absolute left-0 top-0 origin-top-left will-change-transform" style={{ width: fitW, height: fitH, transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown} alt={alt} draggable={false} className="size-full object-contain shadow-[0_30px_60px_rgb(0_0_0/0.3)]" style={{ filter: filter.filter }} />
          <span className="pointer-events-none absolute inset-0" style={{ background: filter.overlay, mixBlendMode: "multiply" }} />
        </div>

        {loupe && onImage && lens && (
          <span
            className="pointer-events-none absolute rounded-full border-4 border-background shadow-[0_12px_40px_rgb(0_0_0/0.45)]"
            style={{
              width: LOUPE,
              height: LOUPE,
              left: lens.x - LOUPE / 2,
              top: lens.y - LOUPE / 2,
              backgroundImage: `url(${fine === "ready" && zoomSrc ? zoomSrc : src})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${w * LOUPE_POWER}px ${h * LOUPE_POWER}px`,
              backgroundPosition: `${-((lens.x - view.x) * LOUPE_POWER - LOUPE / 2)}px ${-((lens.y - view.y) * LOUPE_POWER - LOUPE / 2)}px`,
              filter: filter.filter,
            }}
          />
        )}

        {fine === "loading" && (
          <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-background/90 px-3 py-1.5 text-xs">
            <Loader2 className="size-3.5 animate-spin" aria-hidden /> Loading fine detail
          </span>
        )}
        {fine === "ready" && zoomed && (
          <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1.5 text-xs">Full detail, {longest} px</span>
        )}

        {zoomed && stage.w > 640 && (
          <div
            className="absolute bottom-4 right-4 cursor-pointer overflow-hidden rounded-md border-2 border-background bg-mat shadow-lg"
            style={{ width: navW, height: navH }}
            onPointerDown={(event) => {
              event.stopPropagation();
              event.currentTarget.setPointerCapture(event.pointerId);
              navigateTo(event);
            }}
            onPointerMove={(event) => {
              event.stopPropagation();
              if (event.buttons) navigateTo(event);
            }}
            aria-label="Mini map. Click to move the view."
            role="presentation"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb} alt="" draggable={false} className="size-full object-contain opacity-80" />
            <span
              className="pointer-events-none absolute border-2 border-primary bg-primary/10"
              style={{
                left: Math.max(0, (-view.x / w) * navW),
                top: Math.max(0, (-view.y / h) * navH),
                width: Math.min(navW, (stage.w / w) * navW),
                height: Math.min(navH, (stage.h / h) * navH),
              }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-1 border-t bg-background/95 px-3 py-2">
        <button type="button" onClick={() => zoomBy(1 / 1.4)} disabled={!zoomed} aria-label="Zoom out" className="flex size-9 items-center justify-center rounded-full hover:bg-soft disabled:opacity-40">
          <Minus className="size-4" />
        </button>
        <span className="w-16 text-center text-sm tabular-nums" aria-live="polite">
          {view.scale.toFixed(1)}×
        </span>
        <button type="button" onClick={() => zoomBy(1.4)} disabled={view.scale >= maxScale - 0.01} aria-label="Zoom in" className="flex size-9 items-center justify-center rounded-full hover:bg-soft disabled:opacity-40">
          <Plus className="size-4" />
        </button>
        <button type="button" onClick={reset} disabled={!zoomed} className="ml-1 flex h-9 items-center gap-1.5 rounded-full px-3 text-sm hover:bg-soft disabled:opacity-40">
          <Scan className="size-4" aria-hidden /> Fit
        </button>
        <span className="mx-2 h-5 w-px bg-border" aria-hidden />
        <button
          type="button"
          onClick={() => onLoupeChange(!loupe)}
          aria-pressed={loupe}
          className={cn("flex h-9 items-center gap-1.5 rounded-full px-3 text-sm", loupe ? "bg-foreground text-background" : "hover:bg-soft")}
        >
          <Search className="size-4" aria-hidden /> Magnifier
        </button>
      </div>
    </div>
  );
}
