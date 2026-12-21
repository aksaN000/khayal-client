import { headers } from "next/headers";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { currentUser } from "@/lib/require-role";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const asked = (await headers()).get("x-khayal-path");
  const user = await currentUser(asked?.startsWith("/dashboard") ? asked : "/dashboard");
  return (
    <DashboardShell
      role={user.role}
      pendingSeller={user.role === "seller" && user.sellerStatus !== "approved"}
      artist={{ makesArt: user.makesArt, verified: user.artistVerified }}
      user={{ name: user.name, email: user.email, image: user.image }}
    >
      {children}
    </DashboardShell>
  );
}
