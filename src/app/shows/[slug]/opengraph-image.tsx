import { apiFetch } from "@/lib/api";
import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";
import { formatLabel, type Show } from "@/lib/show";

export const alt = "A show on Khayal";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

const dates = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const show = await apiFetch<Show>(`/shows/${(await params).slug}`).catch(() => null);
  if (!show) return ogCard({ eyebrow: "Shows on Khayal", title: "Shows" });
  const when = show.closesAt ? `${dates.format(new Date(show.opensAt))} to ${dates.format(new Date(show.closesAt))}` : `From ${dates.format(new Date(show.opensAt))}`;
  return ogCard({ eyebrow: `A show · ${formatLabel(show)}`, title: show.title, line: show.subtitle || null, foot: `${when} · curated by ${show.curator}` });
}
