"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { type ColourFamily, COLOURS, colourOf, hslOf } from "@/lib/colours";
import { cn } from "@/lib/utils";

export type FieldWork = {
  _id: string;
  title: string;
  image: string | null;
  palette: { hex: string; share: number }[];
  colours: ColourFamily[];
  by: string | null;
};

type Arrange = "colour" | "light";
type Size = "s" | "m" | "l";

const SIZES: Record<Size, { label: string; min: string }> = {
  s: { label: "Small", min: "28px" },
  m: { label: "Medium", min: "46px" },
  l: { label: "Large", min: "76px" },
};

// ink and paper runs from dark to light across its band, rather than the small swatch stretched wide
const INK_BAND = "linear-gradient(90deg, #1F1B16, #F4EFE4)";

// reds sit both sides of 0 degrees, so the wheel starts just before red
const WHEEL_START = 345;

function placeOf(work: FieldWork) {
  const swatches = work.palette.map((swatch) => ({ ...swatch, ...hslOf(swatch.hex) }));
  const chromatic = swatches.filter((swatch) => swatch.sat > 0.18 && swatch.light > 0.1 && swatch.light < 0.92);
  const main = work.colours[0] === "ink" || chromatic.length === 0 ? null : chromatic.reduce((a, b) => (b.share > a.share ? b : a));
  const light = swatches.reduce((sum, swatch) => sum + swatch.light * swatch.share, 0) / Math.max(0.01, swatches.reduce((sum, swatch) => sum + swatch.share, 0));
  return { main, light, hue: main ? (main.hue - WHEEL_START + 360) % 360 : 0 };
}

export default function ColourField({ works }: { works: FieldWork[] }) {
  const [arrange, setArrange] = useState<Arrange>("colour");
  const [size, setSize] = useState<Size>("m");
  const [showWorks, setShowWorks] = useState(false);
  const [family, setFamily] = useState<ColourFamily | null>(null);
  const [looking, setLooking] = useState<FieldWork | null>(null);

  const placed = useMemo(() => works.map((work) => ({ work, ...placeOf(work) })), [works]);

  const ordered = useMemo(() => {
    const list = [...placed];
    if (arrange === "light") return list.sort((a, b) => a.light - b.light);
    // colour: around the wheel in twenty-four steps, dark to light within a step, then ink and paper from dark to light
    return list.sort((a, b) => {
      if (!a.main !== !b.main) return a.main ? -1 : 1;
      if (!a.main || !b.main) return a.light - b.light;
      const step = Math.floor(a.hue / 15) - Math.floor(b.hue / 15);
      return step || a.light - b.light;
    });
  }, [placed, arrange]);

  const counts = useMemo(() => {
    const tally = new Map<ColourFamily, number>();
    for (const work of works) {
      const first = work.colours[0];
      if (first) tally.set(first, (tally.get(first) ?? 0) + 1);
    }
    return COLOURS.map((colour) => ({ ...colour, count: tally.get(colour.value) ?? 0 })).filter((colour) => colour.count > 0);
  }, [works]);

  const shown = looking ?? null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p id="field-spread" className="text-sm text-muted-foreground">
          How the collection spreads across colour, by each work&apos;s main family. Choose one to bring it forward.
        </p>
        <div className="flex h-10 overflow-hidden rounded-full border" role="group" aria-labelledby="field-spread">
          {counts.map((colour) => (
            <button
              key={colour.value}
              type="button"
              onClick={() => setFamily((current) => (current === colour.value ? null : colour.value))}
              aria-pressed={family === colour.value}
              aria-label={`${colour.label}, ${colour.count} works`}
              title={`${colour.label}, ${colour.count} works`}
              className={cn("relative min-w-6 transition-opacity duration-300", family && family !== colour.value && "opacity-30")}
              style={{ background: colour.value === "ink" ? INK_BAND : colour.swatch, flexGrow: colour.count }}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 text-sm sm:gap-x-6">
        <Choice label="Arrange" value={arrange} onChange={setArrange} options={[{ value: "colour", label: "By colour" }, { value: "light", label: "By light" }]} />
        <Choice label="Tiles" value={size} onChange={setSize} options={(Object.keys(SIZES) as Size[]).map((key) => ({ value: key, label: SIZES[key].label }))} />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showWorks} onChange={(event) => setShowWorks(event.target.checked)} className="size-4 accent-primary" />
          Show the works
        </label>
        {family && (
          <Link href={`/listings?colour=${family}`} className="ml-auto flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline">
            Browse {colourOf(family)?.label.toLowerCase()} works <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_360px]">
        <ul className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${SIZES[size].min}, 1fr))` }} onMouseLeave={() => setLooking(null)}>
          {ordered.map(({ work }) => {
            const dim = family !== null && !work.colours.includes(family);
            return (
              <li key={work._id} className={cn("transition-opacity duration-500", dim && "opacity-15")}>
                <Link
                  href={`/listings/${work._id}`}
                  aria-label={`${work.title}${work.by ? `, ${work.by}` : ""}`}
                  onMouseEnter={() => setLooking(work)}
                  onFocus={() => setLooking(work)}
                  className="relative flex aspect-square flex-col overflow-hidden rounded-[3px] outline-offset-2 transition-transform duration-200 hover:z-10 hover:scale-[1.35] hover:shadow-lg focus-visible:z-10 focus-visible:scale-[1.35]"
                >
                  {showWorks && work.image ? (
                    <Image src={work.image} alt="" fill sizes={size === "l" ? "120px" : "80px"} className="object-cover" />
                  ) : (
                    work.palette.map((swatch, index) => <span key={index} style={{ background: swatch.hex, flexGrow: swatch.share }} aria-hidden />)
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <aside className="hidden lg:block" aria-live="polite">
          <div className="sticky top-24 flex flex-col gap-4">
            <div className="relative aspect-[4/5] w-full bg-mat">
              {shown?.image ? (
                <Image key={shown._id} src={shown.image} alt={shown.title} fill sizes="360px" className="object-contain p-6 drop-shadow-[0_16px_22px_rgb(0_0_0/0.22)]" />
              ) : (
                <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm text-muted-foreground">Rest on a tile to see the work it came from.</p>
              )}
            </div>
            {shown && (
              <div className="flex flex-col gap-2">
                <div className="flex h-3 overflow-hidden rounded-full" aria-hidden>
                  {shown.palette.map((swatch, index) => (
                    <span key={index} style={{ background: swatch.hex, flexGrow: swatch.share }} />
                  ))}
                </div>
                <p className="font-display text-2xl leading-tight">{shown.title}</p>
                {shown.by && <p className="text-sm text-muted-foreground">{shown.by}</p>}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Choice<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label={label}>
      <span className="text-muted-foreground max-sm:hidden">{label}</span>
      <div className="flex rounded-full border p-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn("min-h-8 rounded-full px-3", value === option.value ? "bg-foreground text-background" : "hover:bg-soft")}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
