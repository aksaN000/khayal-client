import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Join Khayal" subtitle="Collect art you love, or show and sell your own.">
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
