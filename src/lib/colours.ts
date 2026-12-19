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
