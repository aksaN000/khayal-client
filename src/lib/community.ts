export type PostKind = "post" | "process" | "sketch" | "finished" | "visit" | "thought" | "other";

export const POST_KIND_LABEL: Record<PostKind, string> = {
  post: "Post",
  process: "Process",
  sketch: "Sketch",
  finished: "Finished work",
  visit: "Exhibition visit",
  thought: "Thought",
  other: "Other",
};

export const BUILT_IN_KINDS = ["process", "sketch", "finished", "visit", "thought"] as const;

export const kindName = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const kindLabel = (post: { kind: PostKind; customKind?: string | null }) =>
  post.kind === "post" ? null : post.kind === "other" ? (post.customKind ? kindName(post.customKind) : "Other") : POST_KIND_LABEL[post.kind];

export type AuthorType = "artist" | "studio";

export const authorLabel = (author: { type?: string; isArtist: boolean }) => (author.type === "studio" ? "Studio" : author.isArtist ? "Verified artist" : "Artist");

export type Author = { id: string; name: string; image: string | null; businessName: string | null; isArtist: boolean; type?: AuthorType; city: string | null };

export type PostImage = { url: string; thumb?: string; width?: number; height?: number; label?: string; alt?: string };

export type Post = {
  _id: string;
  authorId: string;
  author: Author;
  kind: PostKind;
  customKind?: string | null;
  caption: string;
  images: PostImage[];
  linkedListingId: string | null;
  linkedListing: { title: string; price: number; image: string; status: string } | null;
  appreciationCount: number;
  commentCount: number;
  views?: number;
  pinned?: boolean;
  editedAt?: string | null;
  isHidden: boolean;
  hiddenReason: string | null;
  appreciated?: boolean;
  followingAuthor?: boolean;
  topComment?: { author: string; text: string } | null;
  createdAt: string;
};

export type FeedWork = {
  _id: string;
  title: string;
  image: string;
  width?: number;
  height?: number;
  price: number;
  status: string;
  kind: "original" | "print";
  editionSize: number | null;
  stock: number;
  medium: string;
  size: string;
  widthCm: number;
  heightCm: number;
  framed: boolean;
  images: { url: string; thumb?: string; zoom?: string; width?: number; height?: number; alt?: string }[];
  after: string | null;
  seller: { id: string; name: string; businessName: string | null; image: string | null };
  appreciationCount: number;
  commentCount: number;
  appreciated: boolean;
  at: string;
};

export type FeedItem = { type: "post"; at: string; post: Post; reason?: string | null } | { type: "work"; at: string; work: FeedWork };

export type Comment = {
  _id: string;
  targetType: "post" | "listing";
  targetId: string;
  authorId: string;
  author: { name: string; image: string | null; isArtist: boolean; asStudio?: boolean };
  parentId: string | null;
  text: string;
  isHidden: boolean;
  createdAt: string;
};

export type PublicProfile = {
  studio?: boolean;
  _id: string;
  noIndex?: boolean;
  name: string;
  image: string | null;
  coverImage: string | null;
  bio: string | null;
  city: string | null;
  isArtist: boolean;
  makesArt: boolean;
  hasShop: boolean;
  hasStudio?: boolean;
  studios?: { _id: string; name: string; image: string | null; roleName: string; owner: boolean }[];
  businessName: string | null;
  portfolioUrl: string | null;
  commissions?: { open: boolean; note: string } | null;
  credits?: { _id: string; title: string; image: string | null; studioId: string; studio: string; sold: boolean; print?: boolean }[];
  followerCount: number;
  followingCount: number;
  createdAt: string;
  following: boolean;
  followersPublic: boolean;
  followingPublic: boolean;
  isYou: boolean;
  hidden?: boolean;
  blockedByYou?: boolean;
};

export type PersonCard = {
  _id: string;
  studio?: boolean;
  name: string;
  image: string | null;
  city: string | null;
  bio: string | null;
  businessName: string | null;
  isArtist: boolean;
  makesArt: boolean;
  hasShop: boolean;
  // a studio's own account, as opposed to a person (who may sell under a shop name of their own)
  isStudio?: boolean;
  followerCount: number;
  works: number;
  following: boolean;
  isYou: boolean;
};

export const personLabel = (person: { name: string; isArtist: boolean; makesArt: boolean; hasShop: boolean; businessName: string | null }) =>
  person.hasShop && person.businessName ? (person.businessName === person.name ? "Studio" : `Runs ${person.businessName}`) : person.isArtist ? "Verified artist" : person.makesArt ? "Artist" : "Explorer";

export const REPORT_REASONS = [
  { value: "spam", label: "Spam or advertising" },
  { value: "abuse", label: "Abusive or hateful" },
  { value: "not-their-work", label: "Not their own work" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "scam", label: "Scam or paying outside Khayal" },
  { value: "other", label: "Something else" },
] as const;

export function ago(value: string) {
  const seconds = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: days > 300 ? "numeric" : undefined }).format(new Date(value));
}

export const profileHref = (author: { id: string; type?: string }) => (author.type === "studio" ? `/artists/${author.id}` : `/people/${author.id}`);
