import { apiFetch } from "@/lib/api";
import type { Collection } from "@/lib/collections";
import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = "A collection on Khayal";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

// Only public collections have a preview; a private one shows nothing of itself.
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const collection = await apiFetch<Collection>(`/collections/${(await params).id}`).catch(() => null);
  if (!collection) return ogCard({ eyebrow: "Collections on Khayal", title: "A collection" });
  const note = collection.note && collection.note.length > 120 ? `${collection.note.slice(0, 117).trimEnd()}...` : collection.note || null;
  return ogCard({ eyebrow: "A collection on Khayal", title: collection.name, line: note, foot: `Gathered by ${collection.owner.name} · ${collection.count} ${collection.count === 1 ? "work" : "works"}` });
}
