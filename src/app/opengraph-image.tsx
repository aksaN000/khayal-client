import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = "Khayal, a home for Bangladeshi art";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({
    eyebrow: "A home for Bangladeshi art",
    title: "Where imagination finds a home.",
    line: "Explore works, follow artists and studios, and visit shows. Collect when something speaks to you.",
  });
}
