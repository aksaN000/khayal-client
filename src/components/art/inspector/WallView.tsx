"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { type LightKey, lightOf } from "./light";

export const WALLS = [
  { label: "Warm white", hex: "#EDE6DA" },
  { label: "Linen", hex: "#DDD3C2" },
  { label: "Sage", hex: "#B7C0AA" },
  { label: "Dusty blue", hex: "#A9BAC3" },
  { label: "Terracotta", hex: "#C08466" },
  { label: "Charcoal", hex: "#3B3A37" },
];

const SOFA = { w: 210, h: 84, seat: 44 };
const PERSON = 170;
const HANG_GAP = 22;
const EYE_LINE = 150;

export default function WallView({
  src,
  alt,
  widthCm,
  heightCm,
  framed,
  aspect,
  light,
  wall,
  onWallChange,
  extraWalls,
}: {
  src: string;
  alt: string;
  widthCm: number;
  heightCm: number;
  framed: boolean;
  aspect: number;
  light: LightKey;
  wall: string;
  onWallChange: (hex: string) => void;
  extraWalls: { label: string; hex: string }[];
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [person, setPerson] = useState(true);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const sceneW = Math.max(380, widthCm * 1.8, SOFA.w * 1.6);
  const sceneH = Math.max(270, SOFA.h + HANG_GAP + heightCm + 40);
  const floorCm = 18;
  const px = size.w && size.h ? Math.min(size.w / sceneW, size.h / (sceneH + floorCm)) : 0;
  const roomW = sceneW * px;
  const roomH = (sceneH + floorCm) * px;
  const floorY = sceneH * px;

  const bottomCm = Math.max(SOFA.h + HANG_GAP, EYE_LINE - heightCm / 2);
  const artW = widthCm * px;
  const artH = heightCm * px;
  const artLeft = (roomW - artW) / 2;
  const artTop = floorY - (bottomCm + heightCm) * px;
  const frameCm = framed ? Math.min(4, Math.min(widthCm, heightCm) * 0.06) : 0;
  const matCm = framed ? Math.min(7, Math.min(widthCm, heightCm) * 0.1) : 0;
  const innerW = widthCm - 2 * (frameCm + matCm);
  const innerH = heightCm - 2 * (frameCm + matCm);
  const fitInner = innerW / innerH > aspect ? { w: innerH * aspect, h: innerH } : { w: innerW, h: innerW / aspect };
  const dark = ["#3B3A37"].includes(wall) || parseInt(wall.slice(1, 3), 16) < 110;
  const lit = lightOf(light);

  return (
    <div className="flex h-full flex-col">
      <div ref={stageRef} className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
        {px > 0 && (
          <div className="relative overflow-hidden rounded-sm shadow-[0_20px_60px_rgb(0_0_0/0.25)]" style={{ width: roomW, height: roomH, background: wall, filter: lit.filter }}>
            <span className="pointer-events-none absolute inset-x-0 top-0" style={{ height: floorY, background: "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(0,0,0,0.10))" }} />
            <span className="absolute inset-x-0" style={{ top: floorY, height: roomH - floorY, background: "linear-gradient(180deg, #8C6E52, #6E5440)" }} />
            <span className="absolute inset-x-0" style={{ top: floorY - 10 * px, height: 10 * px, background: "rgba(255,255,255,0.35)" }} />

            <div
              className="absolute"
              style={{
                left: artLeft,
                top: artTop,
                width: artW,
                height: artH,
                boxShadow: `0 ${Math.max(4, 2.5 * px)}px ${Math.max(10, 6 * px)}px rgba(0,0,0,0.35)`,
                background: framed ? "linear-gradient(135deg, #7A5638, #4E3522 55%, #6B4A30)" : "#F7F3EA",
                padding: frameCm * px,
              }}
            >
              <div className="flex size-full items-center justify-center" style={{ background: framed ? "#F4EFE4" : "transparent", padding: matCm * px, boxShadow: framed ? "inset 0 1px 3px rgba(0,0,0,0.35)" : undefined }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={alt} draggable={false} style={{ width: fitInner.w * px, height: fitInner.h * px }} className="object-contain" />
              </div>
            </div>

            <div className="absolute flex flex-col items-center" style={{ left: artLeft, top: artTop + artH + 5 * px, width: artW }}>
              <span className={cn("whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium", dark ? "bg-white/85 text-black" : "bg-black/70 text-white")}>
                {widthCm} × {heightCm} cm
              </span>
            </div>

            <svg className="absolute" style={{ left: (roomW - SOFA.w * px) / 2, top: floorY - SOFA.h * px, width: SOFA.w * px, height: SOFA.h * px }} viewBox="0 0 210 84" preserveAspectRatio="none" aria-hidden>
              <rect x="8" y="6" width="194" height="46" rx="7" fill="#6F665A" />
              <rect x="0" y="30" width="22" height="44" rx="6" fill="#625A4F" />
              <rect x="188" y="30" width="22" height="44" rx="6" fill="#625A4F" />
              <rect x="20" y="40" width="170" height="26" rx="5" fill="#7C7366" />
              <line x1="105" y1="40" x2="105" y2="66" stroke="#6A6257" strokeWidth="1.2" />
              <rect x="14" y="74" width="5" height="10" fill="#3E3730" />
              <rect x="191" y="74" width="5" height="10" fill="#3E3730" />
            </svg>

            {person && (
              <svg className="absolute" style={{ left: Math.max(6 * px, (roomW - SOFA.w * px) / 2 - 62 * px), top: floorY - PERSON * px, width: 46 * px, height: PERSON * px }} viewBox="0 0 46 170" preserveAspectRatio="none" aria-hidden>
                <circle cx="23" cy="12" r="11" fill={dark ? "rgba(255,255,255,0.28)" : "rgba(40,32,26,0.28)"} />
                <path d="M9 28 Q23 22 37 28 L41 92 Q38 95 35 92 L33 62 L32 168 L25 168 L23.5 102 L22 168 L15 168 L14 62 L12 92 Q8 95 5 92 Z" fill={dark ? "rgba(255,255,255,0.28)" : "rgba(40,32,26,0.28)"} />
              </svg>
            )}

            <span className="pointer-events-none absolute inset-0" style={{ background: lit.overlay, mixBlendMode: "multiply" }} />

            <div className={cn("absolute bottom-2 left-3 flex items-center gap-2 text-[11px]", dark ? "text-white/85" : "text-black/70")}>
              <span className="block h-1 border-x border-current" style={{ width: 100 * px, borderBottom: "1px solid currentColor" }} />1 m
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t bg-background/95 px-3 py-2">
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Wall colour">
          {[...WALLS, ...extraWalls].map((option) => (
            <button
              key={option.hex + option.label}
              type="button"
              role="radio"
              aria-checked={wall === option.hex}
              aria-label={option.label}
              title={option.label}
              onClick={() => onWallChange(option.hex)}
              className={cn("size-7 rounded-full border", wall === option.hex ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : "")}
              style={{ background: option.hex }}
            />
          ))}
        </div>
        <span className="h-5 w-px bg-border" aria-hidden />
        <button type="button" onClick={() => setPerson(!person)} aria-pressed={person} className={cn("h-9 rounded-full px-3 text-sm", person ? "bg-foreground text-background" : "hover:bg-soft")}>
          Person for scale
        </button>
        <p className="w-full text-center text-xs text-muted-foreground">
          Shown to scale above a 2.1 m sofa{person ? ", beside a 1.7 m person" : ""}. Hung with its centre near eye level{framed ? ", in its frame and mat" : ", unframed"}.
        </p>
      </div>
    </div>
  );
}
