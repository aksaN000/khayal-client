// The colour families works are grouped by (the API works them out from each work's palette).
export const COLOURS = [
  { value: "red", label: "Red", swatch: "#A63A2B" },
  { value: "earth", label: "Earth", swatch: "#A0703F" },
  { value: "gold", label: "Gold", swatch: "#C9A040" },
  { value: "green", label: "Green", swatch: "#5E7D4A" },
  { value: "teal", label: "Teal", swatch: "#3F7F7A" },
  { value: "blue", label: "Blue", swatch: "#3F5F8F" },
  { value: "violet", label: "Violet", swatch: "#6D5A8E" },
  { value: "rose", label: "Rose", swatch: "#B86A7C" },
  { value: "ink", label: "Ink and paper", swatch: "linear-gradient(135deg, #1F1B16 50%, #F4EFE4 50%)" },
] as const;

export type ColourFamily = (typeof COLOURS)[number]["value"];
export const colourOf = (value: string | null | undefined) => COLOURS.find((colour) => colour.value === value) ?? null;

// Same rule as the API (src/utils/colour.ts), so a palette read in the browser links to the families the filter uses.
const MIN_SHARE = 0.06;
const CHROMATIC = 0.12;

function familyOf(hex: string): ColourFamily | null {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = (max - min) / 255;
  const light = (max + min) / 510;
  if (chroma < CHROMATIC || light > 0.92 || light < 0.1) return null;
  let hue = max === r ? ((g - b) / (max - min)) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4;
  hue = (hue * 60 + 360) % 360;
  if (hue < 15 || hue >= 345) return "red";
  if (hue < 45) return "earth";
  if (hue < 65) return "gold";
  if (hue < 160) return "green";
  if (hue < 200) return "teal";
  if (hue < 250) return "blue";
  if (hue < 290) return "violet";
  return "rose";
}

export function familiesOf(palette: { hex: string; share: number }[] | null | undefined): ColourFamily[] {
  if (!palette?.length) return [];
  const shares = new Map<ColourFamily, number>();
  for (const swatch of palette) {
    const family = familyOf(swatch.hex);
    if (family) shares.set(family, (shares.get(family) ?? 0) + swatch.share);
  }
  const chromatic = [...shares.values()].reduce((sum, share) => sum + share, 0);
  if (chromatic < 0.15) return ["ink"];
  return [...shares.entries()]
    .filter(([, share]) => share >= MIN_SHARE)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([family]) => family);
}

// Hue (0 to 360), saturation and lightness (0 to 1) of a #rrggbb colour, for arranging works by colour.
export function hslOf(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return { hue: 0, sat: 0, light };
  const sat = delta / (1 - Math.abs(2 * light - 1));
  let hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  hue = (hue * 60 + 360) % 360;
  return { hue, sat, light };
}
