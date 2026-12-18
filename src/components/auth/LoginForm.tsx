"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Compass, Palette } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { signIn } from "@/lib/auth-client";
import { authErrorMessage, DEMO_ACCOUNTS } from "@/lib/auth-errors";
import { loginSchema } from "@/lib/schemas";
import { clearApiToken } from "@/lib/use-api";
import { withWelcome } from "@/lib/welcome";
import GoogleButton, { GOOGLE_ENABLED } from "./GoogleButton";

type Values = z.infer<typeof loginSchema>;

export function safeRedirect(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : null;
}

export default function LoginForm() {
  const redirect = safeRedirect(useSearchParams().get("redirect"));
  const destination = redirect ?? "/";
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const form = useForm<Values>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  useEffect(() => {
    if (redirect) toast.info("Please log in to continue", { id: "login-required" });
  }, [redirect]);

  const login = async (values: Values) => {
    const { error } = await signIn.email(values);
    if (error) {
      toast.error(authErrorMessage(error, "Login failed. Please try again."));
      return false;
    }
    clearApiToken();
    window.location.assign(withWelcome(destination, "back"));
    return true;
  };

  const loginAsDemo = async (key: keyof typeof DEMO_ACCOUNTS) => {
    setDemoLoading(key);
    const { email, password } = DEMO_ACCOUNTS[key];
    if (!(await login({ email, password }))) setDemoLoading(null);
  };

  return (
    <div className="space-y-7">
      <form onSubmit={form.handleSubmit(login, () => toast.error("Please fix the highlighted fields"))} noValidate>
        <FieldGroup>
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <TextField control={form.control} name="password" label="Password" type="password" placeholder="Your password" autoComplete="current-password" />
          <Button type="submit" className="h-12 w-full rounded-full text-base" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </FieldGroup>
      </form>

      {GOOGLE_ENABLED && (
        <div className="flex flex-col gap-4">
          <FieldSeparator className="my-0">or</FieldSeparator>
          <GoogleButton callbackURL={destination} />
        </div>
      )}

      <div className="border border-dashed p-5">
        <p className="text-sm font-semibold">Just looking around? Try a demo account</p>
        <p className="mt-1 text-xs text-muted-foreground">Sample data is refreshed every night, so feel free to explore.</p>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <Button variant="secondary" className="rounded-full" disabled={demoLoading !== null} onClick={() => loginAsDemo("user")}>
            <Compass /> {demoLoading === "user" ? "Opening..." : DEMO_ACCOUNTS.user.label}
          </Button>
          <Button variant="secondary" className="rounded-full" disabled={demoLoading !== null} onClick={() => loginAsDemo("seller")}>
            <Palette /> {demoLoading === "seller" ? "Opening..." : DEMO_ACCOUNTS.seller.label}
          </Button>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        New to Khayal?{" "}
        <Link
          href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
