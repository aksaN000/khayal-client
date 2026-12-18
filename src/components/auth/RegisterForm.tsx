"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Compass, Palette } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { signUp } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { registerSchema } from "@/lib/schemas";
import { clearApiToken } from "@/lib/use-api";
import { cn } from "@/lib/utils";
import { withWelcome } from "@/lib/welcome";
import GoogleButton, { GOOGLE_ENABLED } from "./GoogleButton";
import { safeRedirect } from "./LoginForm";

type Values = z.infer<typeof registerSchema>;

const TYPES = [
  {
    value: "user",
    title: "I am here to explore art",
    text: "Follow artists, share work you love, join the conversation, and collect a piece when one speaks to you.",
    icon: Compass,
  },
  {
    value: "seller",
    title: "I am an artist",
    text: "Everything an explorer can do, plus a studio page to show your work and, once verified, offer it to collectors.",
    icon: Palette,
  },
] as const;

export default function RegisterForm() {
  const params = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));

  const form = useForm<Values>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", photoURL: "", password: "", accountType: params.get("type") === "seller" ? "seller" : "user" },
  });
  const accountType = form.watch("accountType");

  const onSubmit = async ({ name, email, photoURL, password, accountType }: Values) => {
    const { error } = await signUp.email({ name, email, password, image: photoURL, accountType });
    if (error) {
      toast.error(authErrorMessage(error, "Could not create your account. Please try again."));
      return;
    }
    clearApiToken();
    window.location.assign(withWelcome(accountType === "seller" ? "/dashboard/seller" : (redirect ?? "/"), "new"));
  };

  return (
    <div className="space-y-7">
      <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate>
        <FieldGroup>
          <Controller
            control={form.control}
            name="accountType"
            render={({ field }) => (
              <Field>
                <FieldLabel>What brings you to Khayal?</FieldLabel>
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Account type">
                  {TYPES.map(({ value, title, text, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={field.value === value}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "flex flex-col gap-2 border p-4 text-left transition-colors",
                        field.value === value ? "border-primary bg-card ring-1 ring-primary" : "hover:border-foreground/40",
                      )}
                    >
                      <Icon className="size-5 text-primary" aria-hidden />
                      <span className="font-display text-xl leading-tight">{title}</span>
                      <span className="text-xs leading-relaxed text-muted-foreground">{text}</span>
                    </button>
                  ))}
                </div>
              </Field>
            )}
          />
          {accountType === "user" && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Are you an artist too? You can turn this into an artist account later from your dashboard.
            </p>
          )}
          {accountType === "seller" && (
            <p className="bg-soft p-4 text-sm leading-relaxed text-muted-foreground">
              Your studio page is ready as soon as you join, so you can start sharing your work. To offer pieces to collectors, send us your studio name,
              an ID and a few photos of work in progress from your dashboard. Our team checks them, usually within two days.
            </p>
          )}
          <TextField control={form.control} name="name" label="Full name" placeholder="e.g. Nusrat Jahan" autoComplete="name" />
          <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <ImageField control={form.control} name="photoURL" label="Profile photo" round description="Upload a photo or paste a link to one" />
          <TextField
            control={form.control}
            name="password"
            label="Password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            description="At least 6 characters, with an uppercase and a lowercase letter"
          />
          <Button type="submit" className="h-12 w-full rounded-full text-base" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Creating your account..." : "Create account"}
          </Button>
        </FieldGroup>
      </form>

      {GOOGLE_ENABLED && (
        <div className="flex flex-col gap-4">
          <FieldSeparator className="my-0">or</FieldSeparator>
          <GoogleButton callbackURL={redirect ?? "/"} />
          <p className="text-center text-xs text-muted-foreground">Google sign ups start as explorer accounts. You can become an artist any time from your dashboard.</p>
        </div>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
