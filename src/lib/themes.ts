export type ThemeGroup = "light" | "dark";

export type ThemeInfo = {
  key: string;
  name: string;
  description: string;
  group: ThemeGroup;
  swatch: { bg: string; surface: string; ink: string; accent: string; muted: string };
  font: string;
};

export const THEMES: ThemeInfo[] = [
  {
    key: "paper",
    name: "Paper",
    description: "Warm ivory, like a sketchbook page.",
    group: "light",
    swatch: { bg: "#F5F0E6", surface: "#FBF8F1", ink: "#26221D", accent: "#9E5236", muted: "#6B6256" },
    font: "var(--font-cormorant)",
  },
  {
    key: "clay",
    name: "Clay",
    description: "Soft terracotta, warm and gentle.",
    group: "light",
    swatch: { bg: "#F4E9E3", surface: "#FAF3EF", ink: "#2A201C", accent: "#A4523A", muted: "#6E5A52" },
    font: "var(--font-cormorant)",
  },
  {
    key: "jamdani",
    name: "Jamdani",
    description: "Fine white muslin with threads of gold.",
    group: "light",
    swatch: { bg: "#F7F4EC", surface: "#FCFAF4", ink: "#2A2620", accent: "#876726", muted: "#6A6255" },
    font: "var(--font-cormorant)",
  },
  {
    key: "nakshi",
    name: "Nakshi",
    description: "Kantha cloth: indigo and red thread on cotton.",
    group: "light",
    swatch: { bg: "#F3EEE4", surface: "#F9F5EE", ink: "#1F2A48", accent: "#A33B2B", muted: "#535C78" },
    font: "var(--font-cormorant)",
  },
  {
    key: "shapla",
    name: "Shapla",
    description: "The soft pink of a water lily.",
    group: "light",
    swatch: { bg: "#F7EBEC", surface: "#FCF5F5", ink: "#2C1F24", accent: "#A2405F", muted: "#6C5560" },
    font: "var(--font-cormorant)",
  },
  {
    key: "white",
    name: "Gallery White",
    description: "Clean white walls, like a modern gallery.",
    group: "light",
    swatch: { bg: "#FAFAF7", surface: "#FFFFFF", ink: "#161616", accent: "#161616", muted: "#5A5A56" },
    font: "var(--font-cormorant)",
  },
  {
    key: "news",
    name: "Newsprint",
    description: "Old newspaper: ink on yellowed paper.",
    group: "light",
    swatch: { bg: "#ECE3CC", surface: "#F3ECD9", ink: "#1E1C18", accent: "#8B2E22", muted: "#5B5447" },
    font: "var(--font-old-standard)",
  },
  {
    key: "graphite",
    name: "Graphite",
    description: "Pencil grey, quiet and focused.",
    group: "light",
    swatch: { bg: "#ECEBE7", surface: "#F5F4F1", ink: "#232323", accent: "#46525E", muted: "#5B5B57" },
    font: "var(--font-cormorant)",
  },
  {
    key: "godhuli",
    name: "Godhuli",
    description: "The dusky hour when cattle walk home.",
    group: "dark",
    swatch: { bg: "#2A2331", surface: "#322A3A", ink: "#F0E8EC", accent: "#EBA982", muted: "#BDB0C0" },
    font: "var(--font-cormorant)",
  },
  {
    key: "museum",
    name: "Museum",
    description: "Deep green walls of an old museum.",
    group: "dark",
    swatch: { bg: "#1E2B25", surface: "#24332C", ink: "#EDE7DA", accent: "#D9A66B", muted: "#AAB6AB" },
    font: "var(--font-cormorant)",
  },
  {
    key: "oxblood",
    name: "Oxblood",
    description: "Deep red walls of a grand picture gallery.",
    group: "dark",
    swatch: { bg: "#2A1517", surface: "#331B1E", ink: "#F1E6DC", accent: "#E2B27A", muted: "#C2AAA2" },
    font: "var(--font-cormorant)",
  },
  {
    key: "indigo",
    name: "Indigo",
    description: "Bengal indigo, calm and deep.",
    group: "dark",
    swatch: { bg: "#1B2236", surface: "#222B42", ink: "#E9E6DD", accent: "#E0A96D", muted: "#A9B0C4" },
    font: "var(--font-cormorant)",
  },
  {
    key: "cyanotype",
    name: "Cyanotype",
    description: "Prussian-blue sun prints: white lines on blue.",
    group: "dark",
    swatch: { bg: "#173556", surface: "#1C3D62", ink: "#EAF1F8", accent: "#F2D79B", muted: "#A9BCD1" },
    font: "var(--font-courier)",
  },
  {
    key: "night",
    name: "Night",
    description: "Warm charcoal for evening viewing.",
    group: "dark",
    swatch: { bg: "#171513", surface: "#201D1A", ink: "#EEE7DB", accent: "#D7926B", muted: "#A99F92" },
    font: "var(--font-cormorant)",
  },
];

export const THEME_KEYS = THEMES.map((theme) => theme.key);
export const DEFAULT_THEME = "paper";
