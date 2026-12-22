import type { MetadataRoute } from "next";

// What a phone needs to install Khayal as an app: its name, icons, the page colour for the splash screen,
// full-screen display, and the long-press shortcuts on the home screen icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Khayal",
    short_name: "Khayal",
    description: "A home for Bangladeshi art: explore artists and studios, follow their work and collect a print.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F5F0E6",
    theme_color: "#F5F0E6",
    categories: ["art", "lifestyle", "shopping"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Browse art", url: "/listings", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Feed", url: "/feed", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Messages", url: "/messages", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
