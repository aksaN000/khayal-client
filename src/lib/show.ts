import type { Listing } from "./listing";

export type ShowState = "upcoming" | "on-view" | "past";
export type ShowStatus = "draft" | "pending" | "published" | "rejected";
export type ShowFormat = "online" | "in-person";
export type ShowVenue = { name: string; address: string; city: string; mapUrl: string | null };

export type ShowSummary = {
  _id: string;
  slug: string;
  title: string;
  subtitle: string;
  curator: string;
  curatorId: string | null;
  cover: { url: string; thumb?: string } | null;
  preview: string[];
  count: number;
  opensAt: string;
  closesAt: string | null;
  published: boolean;
  status: ShowStatus;
  reviewNote: string | null;
  format: ShowFormat;
  city: string | null;
  state: ShowState;
};

export type ShowWork = Pick<
  Listing,
  "_id" | "title" | "images" | "price" | "status" | "kind" | "editionSize" | "stock" | "medium" | "widthCm" | "heightCm" | "framed" | "original" | "category" | "seller" | "sellerId"
>;

export type Show = Omit<ShowSummary, "preview" | "count" | "city"> & {
  statement: string;
  workIds: string[];
  works: ShowWork[];
  venue: ShowVenue | null;
  receptionAt: string | null;
  receptionNote: string;
  curatorAccount: { _id: string; name: string; image: string | null; kind: "studio" | "person" } | null;
  reminded: boolean;
  reminders: number;
};

const DAY = 86_400_000;
// Shows happen in Bangladesh, so dates read the same on the server and in every browser.
const TZ = "Asia/Dhaka";
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: TZ });
const full = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ });
const parts = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
// one clock across Khayal: 24 hours, two digits, Dhaka time (16:00, 04:21)
const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TZ });

export const longDate = (value: string) => full.format(new Date(value));
export const timeOf = (value: string) => clock.format(new Date(value));
export const dateParts = (value: string) => {
  const found = Object.fromEntries(parts.formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  return { day: found.day, month: found.month, year: found.year };
};

// "today", "tomorrow", "in 5 days", "in 3 weeks"
// counted in Dhaka calendar days, so a show on the 25th is "in 3 days" on the 22nd at any hour
const dhakaDay = (time: number) => Date.parse(`${new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(time))}T00:00:00Z`);

export function fromNow(value: string, now = Date.now()) {
  const days = Math.round((dhakaDay(new Date(value).getTime()) - dhakaDay(now)) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  if (days < 21) return `in ${days} days`;
  return `in ${Math.round(days / 7)} weeks`;
}

export function showDates(show: { state: ShowState; opensAt: string; closesAt: string | null }) {
  if (show.state === "upcoming") return `Opens ${dayMonth.format(new Date(show.opensAt))}`;
  if (show.state === "past") return show.closesAt ? `Closed ${dayMonth.format(new Date(show.closesAt))}` : "Closed";
  return show.closesAt ? `On view until ${dayMonth.format(new Date(show.closesAt))}` : "On view now";
}

// The short line that says where a show is in its life.
export function showMoment(show: { state: ShowState; opensAt: string; closesAt: string | null }) {
  if (show.state === "upcoming") return `Opens ${fromNow(show.opensAt)}`;
  if (show.state === "past") return show.closesAt ? `Closed ${dayMonth.format(new Date(show.closesAt))}` : "Closed";
  return show.closesAt ? `Closes ${fromNow(show.closesAt)}` : "On view";
}

export const formatLabel = (show: { format: ShowFormat; city?: string | null; venue?: ShowVenue | null }) =>
  show.format === "in-person" ? `In person${(show.venue?.city ?? show.city) ? ` · ${show.venue?.city ?? show.city}` : ""}` : "Online";

// Calendar links for an in-person show: the opening reception if there is one, otherwise the opening day.
function calendarEvent(show: Pick<Show, "title" | "slug" | "opensAt" | "receptionAt" | "receptionNote" | "venue">) {
  const start = new Date(show.receptionAt ?? show.opensAt);
  const end = new Date(start.getTime() + (show.receptionAt ? 2 : 8) * 60 * 60 * 1000);
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const place = show.venue ? `${show.venue.name}, ${show.venue.address}, ${show.venue.city}` : "";
  const title = show.receptionAt ? `${show.title}: opening` : show.title;
  const details = `${show.receptionNote ? `${show.receptionNote}. ` : ""}https://khayal-art.vercel.app/shows/${show.slug}`;
  return { start: stamp(start), end: stamp(end), place, title, details };
}

export function googleCalendarUrl(show: Parameters<typeof calendarEvent>[0]) {
  const event = calendarEvent(show);
  const params = new URLSearchParams({ action: "TEMPLATE", text: event.title, dates: `${event.start}/${event.end}`, details: event.details, location: event.place });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function icsHref(show: Parameters<typeof calendarEvent>[0]) {
  const event = calendarEvent(show);
  const escape = (text: string) => text.replace(/[,;\\]/g, (c) => `\\${c}`);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Khayal//Shows//EN",
    "BEGIN:VEVENT",
    `UID:${show.slug}@khayal.art`,
    `DTSTAMP:${event.start}`,
    `DTSTART:${event.start}`,
    `DTEND:${event.end}`,
    `SUMMARY:${escape(event.title)}`,
    `LOCATION:${escape(event.place)}`,
    `DESCRIPTION:${escape(event.details)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}
