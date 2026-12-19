import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell, { AUTH_ART } from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell art={AUTH_ART.register} title="Join Khayal" subtitle="A home for Bangladeshi artists and the people who love their work.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
