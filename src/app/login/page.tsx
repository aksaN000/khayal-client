import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AuthShell, { AUTH_ART } from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getServerSession } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import { dashboardPath, type Role } from "@/lib/types";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  // someone already signed in goes on to where they were heading, or to their dashboard, not to a second log-in form
  const session = await getServerSession().catch(() => null);
  if (session) {
    const target = (await searchParams).redirect;
    const safe = target?.startsWith("/") && !target.startsWith("//") && !target.startsWith("/\\") ? target : null;
    redirect(safe ?? dashboardPath(((session.user as { role?: Role }).role ?? "user") as Role));
  }
  const { mode } = await getSite();
  return (
    <AuthShell art={AUTH_ART.login} title="Welcome back" subtitle="Log in to follow artists, keep the works you love and join the conversation.">
      <Suspense>
        <LoginForm demos={mode === "demo"} />
      </Suspense>
    </AuthShell>
  );
}
