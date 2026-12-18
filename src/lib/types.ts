export type Role = "user" | "seller" | "admin";
export type SellerStatus = "pending" | "approved" | "rejected" | null;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: Role;
  sellerStatus?: SellerStatus;
};

export function dashboardPath(role: Role | undefined) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}
