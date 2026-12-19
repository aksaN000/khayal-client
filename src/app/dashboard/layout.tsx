import DashboardShell from "@/components/dashboard/DashboardShell";
import { currentUser } from "@/lib/require-role";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await currentUser("/dashboard");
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
