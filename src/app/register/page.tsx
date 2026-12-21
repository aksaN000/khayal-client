import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AuthShell, { AUTH_ART } from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { getServerSession } from "@/lib/server-api";
import { dashboardPath, type Role } from "@/lib/types";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  // someone already signed in has no account to create: "I am an artist" and "Open your studio" take them
  // to the next step for their account instead of the sign-up form
  const session = await getServerSession();
  if (session) {
    const role = ((session.user as { role?: Role }).role ?? "user") as Role;
    const { type } = await searchParams;
    if (type === "seller") redirect(role === "seller" ? "/dashboard/studios" : "/dashboard/user/become-seller");
    redirect(dashboardPath(role));
  }
  return (
    <AuthShell art={AUTH_ART.register} title="Join Khayal" subtitle="A home for Bangladeshi artists and the people who love their work.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
