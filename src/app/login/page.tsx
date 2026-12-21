import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell, { AUTH_ART } from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const { mode } = await getSite();
  return (
    <AuthShell art={AUTH_ART.login} title="Welcome back" subtitle="Log in to follow artists, keep the works you love and join the conversation.">
      <Suspense>
        <LoginForm demos={mode === "demo"} />
      </Suspense>
    </AuthShell>
  );
}
