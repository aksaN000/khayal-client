import { redirect } from "next/navigation";
import { getServerSession } from "./server-api";
import type { Role, SellerStatus } from "./types";

export async function currentUser(redirectTo: string) {
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(redirectTo)}`);
  const user = session.user as { id: string; name: string; email: string; image?: string | null; role?: Role; sellerStatus?: SellerStatus; artistVerified?: boolean | null };
  return { ...user, role: (user.role ?? "user") as Role, sellerStatus: user.sellerStatus ?? null, artistVerified: Boolean(user.artistVerified) };
}

export async function requireRole(path: string, ...roles: Role[]) {
  const user = await currentUser(path);
  if (!roles.includes(user.role)) redirect("/unauthorized");
  return user;
}
