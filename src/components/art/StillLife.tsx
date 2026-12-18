import { cn } from "@/lib/utils";

const PALETTES = {
  river: { bg: "#3F5F7A", sun: "#C98B6B", land: "#2C3B47", moon: "#E7D3B0" },
  field: { bg: "#CFDAD4", sun: "#E6C98F", land: "#5E7C6B", moon: "#F4EEDF" },
  dusk: { bg: "#6E4F63", sun: "#EBA982", land: "#3A2D3A", moon: "#F1D9C4" },
} as const;

export type StillLifePalette = keyof typeof PALETTES;

export default function StillLife({ palette = "river", className }: { palette?: StillLifePalette; className?: string }) {
  const colors = PALETTES[palette];
  return (
    <div className={cn("relative aspect-[4/5] overflow-hidden", className)} style={{ background: colors.bg }} aria-hidden>
      <span className="absolute left-[-10%] top-[6%] block aspect-square w-[64%] rounded-full" style={{ background: colors.sun }} />
      <span className="absolute right-[12%] top-[24%] block aspect-square w-[34%] rounded-full" style={{ background: colors.moon }} />
      <span className="absolute inset-x-0 bottom-0 block h-[32%]" style={{ background: colors.land }} />
    </div>
  );
}
