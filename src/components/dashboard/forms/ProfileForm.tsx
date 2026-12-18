"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { sendJson } from "@/lib/use-api";

const text = (max: number, message?: string) => z.string().trim().max(max, message);

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  image: z.union([z.url("Add a valid photo link"), z.literal("")]),
  phone: z.union([z.string().trim().regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a Bangladeshi mobile number, like 01712345678"), z.literal("")]),
  city: text(60),
  address: text(200),
  bio: text(600, "Keep it under 600 characters"),
  businessName: text(80),
  businessDescription: text(1000, "Keep it under 1000 characters"),
  portfolioUrl: z.union([z.url("Enter a valid link"), z.literal("")]),
  coverImage: z.union([z.url(), z.literal("")]),
});

type Values = z.infer<typeof schema>;

export type Profile = Partial<Record<keyof Values, string | null>> & { name: string; email: string };

export default function ProfileForm({ profile, artist = false }: { profile: Profile; artist?: boolean }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: profile.name,
      image: profile.image ?? "",
      phone: profile.phone ?? "",
      city: profile.city ?? "",
      address: profile.address ?? "",
      bio: profile.bio ?? "",
      businessName: profile.businessName ?? "",
      businessDescription: profile.businessDescription ?? "",
      portfolioUrl: profile.portfolioUrl ?? "",
      coverImage: profile.coverImage ?? "",
    },
  });

  const onSubmit = async (values: Values) => {
    const empty = (value: string) => (value.trim() ? value.trim() : null);
    const body: Record<string, unknown> = {
      name: values.name,
      image: empty(values.image),
      phone: values.phone,
      city: empty(values.city),
      address: empty(values.address),
      bio: empty(values.bio),
    };
    if (artist) {
      Object.assign(body, {
        businessName: empty(values.businessName),
        businessDescription: empty(values.businessDescription),
        portfolioUrl: values.portfolioUrl,
        coverImage: empty(values.coverImage),
      });
    }
    try {
      await sendJson("/users/me", "PATCH", body);
      toast.success("Your profile was saved");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <p className="text-sm text-muted-foreground">
          Signed in as <span className="font-semibold text-foreground">{profile.email}</span>
        </p>
        <TextField control={form.control} name="name" label="Full name" autoComplete="name" />
        <ImageField control={form.control} name="image" label="Profile photo" round />
        <TextField control={form.control} name="phone" label="Mobile number" placeholder="01712345678" autoComplete="tel" description="Used only for delivery." />
        <TextField control={form.control} name="city" label="City" placeholder="Dhaka" />
        <TextField control={form.control} name="address" label="Delivery address" placeholder="House, road, area" autoComplete="street-address" />
        <TextField control={form.control} name="bio" label="About you" multiline placeholder="A line or two for your profile." />
        {artist && (
          <>
            <FieldSeparator>Studio</FieldSeparator>
            <TextField control={form.control} name="businessName" label="Studio name" />
            <TextField control={form.control} name="businessDescription" label="Artist statement" multiline />
            <TextField control={form.control} name="portfolioUrl" label="Portfolio or social link" type="url" placeholder="https://" />
            <ImageField control={form.control} name="coverImage" label="Studio cover image" description="A wide photo or work shown at the top of your studio page." />
          </>
        )}
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save profile"}
        </Button>
      </FieldGroup>
    </form>
  );
}
