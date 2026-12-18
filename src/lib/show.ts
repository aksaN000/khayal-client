import type { Listing } from "./listing";

export type ShowState = "upcoming" | "on-view" | "past";

export type ShowSummary = {
  _id: string;
  slug: string;
  title: string;
  subtitle: string;
  curator: string;
  cover: { url: string; thumb?: string } | null;
  preview: string[];
  count: number;
  opensAt: string;
  closesAt: string | null;
  published: boolean;
  state: ShowState;
};

export type ShowWork = Pick<
  Listing,
  "_id" | "title" | "images" | "price" | "status" | "kind" | "editionSize" | "stock" | "medium" | "widthCm" | "heightCm" | "framed" | "original" | "category" | "seller" | "sellerId"
>;

export type Show = Omit<ShowSummary, "preview" | "count"> & { statement: string; workIds: string[]; works: ShowWork[] };

const day = (value: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" }).format(new Date(value));

export function showDates(show: { state: ShowState; opensAt: string; closesAt: string | null }) {
  if (show.state === "upcoming") return `Opens ${day(show.opensAt)}`;
  if (show.state === "past") return show.closesAt ? `Closed ${day(show.closesAt)}` : "Closed";
  return show.closesAt ? `On view until ${day(show.closesAt)}` : "On view now";
}
