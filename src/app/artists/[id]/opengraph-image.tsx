import type { ArtistSummary } from "@/components/home/Sections";
import { apiFetch } from "@/lib/api";
import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = "An artist on Khayal";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const artist = await apiFetch<ArtistSummary & { businessDescription?: string | null }>(`/artists/${(await params).id}`).catch(() => null);
  if (!artist) return ogCard({ eyebrow: "Artists on Khayal", title: "Artists and studios" });
  const studio = artist.kind === "studio";
  // a studio's story is its business description
  const about = artist.bio ?? artist.businessDescription ?? null;
  const bio = about && about.length > 120 ? `${about.slice(0, 117).trimEnd()}...` : about;
  const works = artist.availableCount ? `${artist.availableCount} ${artist.availableCount === 1 ? "work" : "works"} to see` : null;
  return ogCard({
    eyebrow: studio ? "A studio on Khayal" : "An artist on Khayal",
    title: artist.businessName ?? artist.name,
    line: bio,
    foot: [artist.city, works].filter(Boolean).join(" · ") || null,
  });
}
