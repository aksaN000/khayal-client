export type LightKey = "gallery" | "daylight" | "warm" | "evening";

export const LIGHTS: { key: LightKey; label: string; hint: string; filter: string; overlay: string }[] = [
  { key: "gallery", label: "Gallery", hint: "Neutral, as photographed", filter: "none", overlay: "transparent" },
  { key: "daylight", label: "Daylight", hint: "A bright room near a window", filter: "brightness(1.06) saturate(1.04) contrast(1.02)", overlay: "rgba(220,235,255,0.06)" },
  { key: "warm", label: "Warm lamp", hint: "A bulb in the evening", filter: "sepia(0.18) saturate(1.08) brightness(0.97) hue-rotate(-6deg)", overlay: "rgba(255,190,110,0.10)" },
  { key: "evening", label: "Evening", hint: "Low light after sunset", filter: "brightness(0.74) contrast(1.06) saturate(0.9) sepia(0.2)", overlay: "rgba(40,30,60,0.18)" },
];

export const lightOf = (key: LightKey) => LIGHTS.find((light) => light.key === key) ?? LIGHTS[0];
