import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to follow artists, keep the works you love and join the conversation.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
