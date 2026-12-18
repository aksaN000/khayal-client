"use client";

import { useRef, useState } from "react";
import type { PostImage } from "@/lib/community";

export default function CompareView({ before, after, beforeLabel, afterLabel }: { before: PostImage; after: PostImage; beforeLabel: string; afterLabel: string }) {
  const [split, setSplit] = useState(50);
  const boxRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const move = (clientX: number) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSplit(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-4 sm:p-8">
      <div
        ref={boxRef}
        className="relative aspect-[4/3] max-h-full w-full max-w-5xl touch-none select-none overflow-hidden bg-mat"
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          move(event.clientX);
        }}
        onPointerMove={(event) => dragging.current && move(event.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={after.url} alt={after.alt ?? afterLabel} draggable={false} className="absolute inset-0 size-full object-contain" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before.url} alt={before.alt ?? beforeLabel} draggable={false} className="absolute inset-0 size-full bg-mat object-contain" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-background shadow-[0_0_0_1px_rgb(0_0_0/0.15)]" style={{ left: `${split}%` }}>
          <span className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background text-sm shadow-lg">⇆</span>
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs">{beforeLabel}</span>
        <span className="absolute right-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs">{afterLabel}</span>
      </div>
      <label className="flex w-full max-w-md items-center gap-3 text-xs text-muted-foreground">
        <span>{beforeLabel}</span>
        <input type="range" min={0} max={100} value={Math.round(split)} onChange={(event) => setSplit(Number(event.target.value))} className="flex-1 accent-[var(--primary)]" aria-label="Compare position" />
        <span>{afterLabel}</span>
      </label>
    </div>
  );
}
