import type { PersonCard } from "./community";
import type { Listing } from "./listing";

// A named set of works someone gathered (the API's /collections).
export type CollectionCard = { _id: string; name: string; note: string; public: boolean; count: number; covers: string[]; updatedAt: string; hasWork?: boolean };
export type Collection = Omit<CollectionCard, "covers" | "hasWork"> & { mine: boolean; owner: Omit<PersonCard, "isYou">; works: Listing[] };
