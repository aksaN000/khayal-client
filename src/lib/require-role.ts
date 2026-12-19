import { redirect } from "next/navigation";
import { getServerSession } from "./server-api";
import type { Role, SellerStatus } from "./types";

export async function currentUser(redirectTo: string) {
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(redirectTo)}`);
  const user = session.user as { id: string; name: string; email: string; image?: string | null; role?: Role; sellerStatus?: SellerStatus; artistVerified?: boolean | null; makesArt?: boolean | null };
  const role = (user.role ?? "user") as Role;
  const sellerStatus = user.sellerStatus ?? null;
  return { ...user, role, sellerStatus, artistVerified: Boolean(user.artistVerified), makesArt: Boolean(user.makesArt) || role === "seller" || Boolean(sellerStatus) };
}

export async function requireRole(path: string, ...roles: Role[]) {
  const user = await currentUser(path);
  if (!roles.includes(user.role)) redirect("/unauthorized");
  return user;
}
