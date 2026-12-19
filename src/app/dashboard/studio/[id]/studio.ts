import { cache } from "react";
import type { StudioPermission } from "@/lib/studio";
import { serverFetch } from "@/lib/server-api";

export type StudioProfile = {
  _id: string;
  name: string;
  image: string | null;
  description: string | null;
  city: string | null;
  coverImage: string | null;
  messagesFrom?: "everyone" | "following" | "nobody";
  me: { owner: boolean; roleName: string; permissions: StudioPermission[] };
};

export const studioProfile = cache((id: string) => serverFetch<StudioProfile>(`/studios/${id}`));
