import { redirect } from "next/navigation";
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
  suspended?: boolean;
  me: { owner: boolean; roleName: string; permissions: StudioPermission[] };
};

export const studioProfile = cache((id: string) => serverFetch<StudioProfile>(`/studios/${id}`));

// a studio page that needs one right: members whose role lacks it are told which right, rather than shown "not found"
export async function studioFor(id: string, permission: StudioPermission) {
  const studio = await studioProfile(id);
  if (!studio.me.permissions.includes(permission)) redirect(`/dashboard/studio/${id}/no-access?need=${permission}`);
  return studio;
}
