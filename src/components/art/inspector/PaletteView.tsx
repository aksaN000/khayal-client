"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { describe, extractPalette, readable, type Swatch } from "./palette";

export function usePalette(src: string, enabled: boolean) {
  const [state, setState] = useState<{ src: string; swatches: Swatch[] | null; failed: boolean } | null>(null);
  useEffect(() => {
    if (!enabled || state?.src === src) return;
    let active = true;
    extractPalette(src)
      .then((swatches) => active && setState({ src, swatches, failed: false }))
      .catch(() => active && setState({ src, swatches: null, failed: true }));
    return () => {
      active = false;
    };
  }, [src, enabled, state?.src]);
  const current = state?.src === src ? state : null;
  return { swatches: current?.swatches ?? null, failed: Boolean(current?.failed) };
}

export default function PaletteView({
  image,
  alt,
  swatches,
  failed,
  onUseAsWall,
}: {
  image: string;
  alt: string;
  swatches: Swatch[] | null;
  failed: boolean;
  onUseAsWall?: (hex: string) => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);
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
    <div className="h-full overflow-y-auto">
      <div className="mx-auto grid max-w-5xl gap-8 p-5 sm:p-10 lg:grid-cols-[minmax(0,320px)_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={alt} className="mx-auto max-h-[60svh] w-full object-contain shadow-[0_20px_50px_rgb(0_0_0/0.25)]" />
        <div className="flex flex-col gap-6">
          <div>
            <h3 className="font-sans text-base font-semibold">The colours in this image</h3>
            <p className="mt-1 text-sm text-muted-foreground">Measured from the photo, largest areas first. Screens and light change how colours look, so treat these as a guide.</p>
          </div>
          {!swatches && !failed && <div className="h-40 animate-pulse rounded-lg bg-soft" />}
          {failed && <p className="rounded-lg bg-soft p-4 text-sm text-muted-foreground">The colours of this photo cannot be measured in the browser.</p>}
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
                        {onUseAsWall && (
                          <button type="button" onClick={() => onUseAsWall(swatch.hex)} className="rounded-full border px-2.5 py-1 text-xs hover:bg-soft">
                            Try as wall colour
                          </button>
                        )}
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
  );
}
