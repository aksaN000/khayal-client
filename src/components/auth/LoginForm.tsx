"use client";

import { clearClientSession } from "@/lib/client-session";

import { zodResolver } from "@hookform/resolvers/zod";
import { Compass, Palette, Store } from "lucide-react";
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
import { authedFetch } from "@/lib/use-api";
import { withWelcome } from "@/lib/welcome";
import GoogleButton, { GOOGLE_ENABLED } from "./GoogleButton";

type Values = z.infer<typeof loginSchema>;

export function safeRedirect(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : null;
}

const DEMOS = [
  ["user", Compass, "Nusrat follows artists, saves works and collects."],
  ["artist", Palette, "Nadia sells her own watercolour prints and works as a printmaker at Nodi Print Studio."],
  ["studio", Store, "Tahmina runs her family's Rong Atelier with a team, and sells her own calligraphy too."],
] as const;

// demos: the one-click demo accounts, shown only while the site is in Demo mode
export default function LoginForm({ demos = true }: { demos?: boolean }) {
  const redirect = safeRedirect(useSearchParams().get("redirect"));
  const destination = redirect ?? "/";
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const form = useForm<Values>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  useEffect(() => {
    if (redirect) toast.info("Please log in to continue", { id: "login-required" });
  }, [redirect]);

  const login = async (values: Values, landing?: () => Promise<string | null>) => {
    const { error } = await signIn.email(values);
    if (error) {
      toast.error(authErrorMessage(error, "Login failed. Please try again."));
      return false;
    }
    // nothing from a previous account (studio choice, chat windows) carries over
    clearClientSession();
    const target = (!redirect && landing ? await landing().catch(() => null) : null) ?? destination;
    window.location.assign(withWelcome(target, "back"));
    return true;
  };

  const loginAsDemo = async (key: keyof typeof DEMO_ACCOUNTS) => {
    setDemoLoading(key);
    const { email, password } = DEMO_ACCOUNTS[key];
    const landing =
      key === "studio"
        ? async () => {
            const [studio] = await authedFetch<{ _id: string }[]>("/studios/mine");
            return studio ? `/dashboard/studio/${studio._id}` : null;
          }
        : key === "artist"
          ? async () => "/dashboard/seller"
          : undefined;
    if (!(await login({ email, password }, landing))) setDemoLoading(null);
  };

  return (
    <div className="space-y-7">
      <form
        onSubmit={form.handleSubmit(
          (values) => login(values),
          () => toast.error("Please fix the highlighted fields"),
        )}
        noValidate
      >
        <FieldGroup>
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" required />
          <TextField control={form.control} name="password" label="Password" type="password" placeholder="Your password" autoComplete="current-password" required />
          <Button type="submit" className="h-12 w-full rounded-full text-base" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Logging in..." : "Log in"}
          </Button>
        </FieldGroup>
      </form>

      {GOOGLE_ENABLED && (
        <div className="flex flex-col gap-4">
          <FieldSeparator className="my-0">or</FieldSeparator>
          <GoogleButton callbackURL={destination} />
        </div>
      )}

      {demos && (
        <div className="border border-dashed p-5">
          <p className="text-sm font-semibold">Just looking around? Try a demo account</p>
          <p className="mt-1 text-xs text-muted-foreground">Sample data is refreshed every night, so feel free to explore.</p>
          <div className="mt-4 flex flex-col gap-2">
            {DEMOS.map(([key, Icon, text]) => (
              <button
                key={key}
                type="button"
                disabled={demoLoading !== null}
                onClick={() => loginAsDemo(key)}
                className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-colors hover:border-foreground/40 disabled:opacity-60"
              >
                <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{demoLoading === key ? "Opening..." : DEMO_ACCOUNTS[key].label}</span>
                  <span className="block text-xs text-muted-foreground">{text}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-center text-sm text-muted-foreground">
        New to Khayal?{" "}
        <Link href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"} className="font-semibold text-primary underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
