export type Condition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active" | "reserved";

export type ListingImage = { url: string; thumb?: string; zoom?: string; width?: number; height?: number; alt?: string };

export function thumbOf(image: ListingImage | undefined) {
  return image?.thumb ?? image?.url ?? "";
}

export type Listing = {
  _id: string;
  title: string;
  description: string;
  images: ListingImage[];
  sampleOnly?: boolean;
  price: number;
  categoryId: string;
  category: { name: string; slug: string };
  categoryPending?: boolean;
  appreciationCount?: number;
  commentCount?: number;
  condition: Condition;
  location: string;
  sellerId: string;
  seller: { id: string; name: string; image: string | null; businessName: string | null; city: string | null };
  status: ListingStatus;
  // a custom piece: who it was made for (only they and the artist's side can see it)
  madeFor?: { _id: string; name: string; you: boolean } | null;
  isFeatured: boolean;
  // featured right now: a one-week feature ends on its own
  featuredNow?: boolean;
  // colour families of the first photo, worked out by the API
  colours?: string[];
  featuredAt?: string | null;
  views: number;
  kind: "original" | "print";
  medium: string;
  widthCm: number;
  heightCm: number;
  depthCm: number | null;
  year: number | null;
  framed: boolean;
  editionSize: number | null;
  stock: number;
  original: {
    artist: string;
    title: string;
    date: string;
    medium: string;
    holder: string;
    sourceUrl: string;
    license: string;
    note?: { text: string; source: string; license: string } | null;
  } | null;
  credit?: { userId: string | null; name: string } | null;
  deliveryFee: number;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  availableCount: number;
  listingCount: number;
  suggested?: boolean;
};

export type Page<T> = { items: T[]; meta: { page: number; limit: number; total: number; totalPages: number } };

export const CONDITION_LABEL: Record<Condition, string> = {
  new: "Fresh from the studio",
  "like-new": "Pre-owned, as new",
  used: "Pre-owned, shows age",
  refurbished: "Restored",
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "popular", label: "Most viewed" },
] as const;

export function taka(amount: number) {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}

export function artistOf(listing: Pick<Listing, "original" | "seller">) {
  return listing.original?.artist ?? listing.seller.name;
}

// How a work is credited wherever it appears in a list: a print of an old work says whose original it follows.
export function bylineOf(listing: Pick<Listing, "original" | "seller">) {
  if (!listing.original) return listing.seller.name;
  return afterArtist(listing.original.artist);
}

// "After Sargent", or "After an unknown artist" rather than "After Unknown artist"
export function afterArtist(artist: string) {
  return /^unknown\b/i.test(artist) ? `After an ${artist.charAt(0).toLowerCase()}${artist.slice(1)}` : `After ${artist}`;
}

// museum names that already start with "The" are not given a second one
export const heldBy = (holder: string) => (/^the\s/i.test(holder) ? holder : `the ${holder}`);

export function sizeLabel(listing: Pick<Listing, "widthCm" | "heightCm" | "depthCm">) {
  return `${listing.widthCm} × ${listing.heightCm}${listing.depthCm ? ` × ${listing.depthCm}` : ""} cm`;
}

type EditionInfo = { kind: "original" | "print"; editionSize?: number | null; stock?: number; status?: string };

export function typeLabel(work: EditionInfo) {
  return work.kind === "print" ? `Fine-art print, edition of ${work.editionSize ?? "?"}` : "One original";
}

export function availabilityLabel(work: EditionInfo) {
  if (work.status === "sold") return work.kind === "print" ? "Edition collected" : "Collected";
  if (work.kind !== "print") return "Available";
  const left = work.stock ?? 0;
  return left <= 3 ? `Only ${left} left` : `${left} of ${work.editionSize} left`;
}

export const sellerKind = (seller: { businessName?: string | null }) => (seller.businessName ? "studio" : "artist");

// One way to say a rating everywhere it reads as a sentence: "4.6 ★ from 5 reviews", or "No reviews yet".
export function ratingText(rating: number | null | undefined, count: number | null | undefined) {
  if (!rating || !count) return "No reviews yet";
  return `${rating.toFixed(1)} ★ from ${count} review${count === 1 ? "" : "s"}`;
}
