"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useSession } from "@/lib/auth-client";
import { sendJson } from "@/lib/use-api";

const text = (max: number, message?: string) => z.string().trim().max(max, message);

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  image: z.union([z.url("Add a valid photo link"), z.literal("")]),
  phone: z.union([z.string().trim().regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a Bangladeshi mobile number, like 01712345678"), z.literal("")]),
  city: text(60),
  address: text(200),
  bio: text(600, "Keep it under 600 characters"),
  portfolioUrl: z.union([z.url("Enter a valid link"), z.literal("")]),
  profileCover: z.union([z.url(), z.literal("")]),
  makesArt: z.boolean(),
  commissionsOpen: z.boolean(),
  commissionsNote: text(300, "Keep the note under 300 characters"),
});

type Values = z.infer<typeof schema>;

export type Profile = Partial<Record<Exclude<keyof Values, "makesArt" | "commissionsOpen" | "commissionsNote">, string | null>> & {
  commissions?: { open: boolean; note: string } | null;
  _id: string;
  name: string;
  email: string;
  makesArt?: boolean;
  artistVerified?: boolean;
  role?: string;
  sellerStatus?: string | null;
};

export default function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { refetch } = useSession();
  const alreadyArtist = profile.role === "seller" || Boolean(profile.sellerStatus) || Boolean(profile.artistVerified);
  // custom pieces are paid like any sale, so they need approval to sell (under their own name or a studio)
  const canSell = profile.role === "seller" && profile.sellerStatus === "approved";
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: profile.name,
      image: profile.image ?? "",
      phone: profile.phone ?? "",
      city: profile.city ?? "",
      address: profile.address ?? "",
      bio: profile.bio ?? "",
      portfolioUrl: profile.portfolioUrl ?? "",
      profileCover: profile.profileCover ?? "",
      makesArt: Boolean(profile.makesArt),
      commissionsOpen: Boolean(profile.commissions?.open),
      commissionsNote: profile.commissions?.note ?? "",
    },
  });
  const makesArt = useWatch({ control: form.control, name: "makesArt" });
  const commissionsOpen = useWatch({ control: form.control, name: "commissionsOpen" });
  const artist = alreadyArtist || makesArt;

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
    if (!alreadyArtist) body.makesArt = values.makesArt;
    if (artist) Object.assign(body, { portfolioUrl: values.portfolioUrl, profileCover: empty(values.profileCover), commissions: { open: values.commissionsOpen, note: values.commissionsNote } });
    try {
      await sendJson("/users/me", "PATCH", body);
      toast.success("Your profile was saved");
      await refetch();
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <FieldSeparator>Public profile</FieldSeparator>
        <TextField control={form.control} name="name" label="Full name" autoComplete="name" />
        <ImageField control={form.control} name="image" label="Profile photo" round />
        <TextField
          control={form.control}
          name="bio"
          label={artist ? "About you and your work" : "About you"}
          multiline
          placeholder={artist ? "What you make, how, and why. This is the statement on your profile." : "A line or two for your profile."}
        />
        {!alreadyArtist && (
          <Controller
            control={form.control}
            name="makesArt"
            render={({ field }) => (
              <Field orientation="horizontal" className="rounded-xl border p-4">
                <FieldContent>
                  <FieldLabel htmlFor="makes-art">I make art</FieldLabel>
                  <FieldDescription>
                    Turn this on to share your own work, sketches and process in the feed as an artist. You can still explore and collect as before.
                  </FieldDescription>
                </FieldContent>
                <Switch id="makes-art" checked={field.value} onCheckedChange={field.onChange} />
              </Field>
            )}
          />
        )}
        {artist && (
          <>
            <TextField control={form.control} name="portfolioUrl" label="Portfolio or social link" type="url" placeholder="https://" />
            <ImageField control={form.control} name="profileCover" label="Profile cover" description="A wide photo of your work or your desk, shown at the top of your profile." />
            {!canSell && (
              <p className="rounded-xl bg-soft px-4 py-3 text-sm text-muted-foreground">
                Want to make pieces to order for people? Custom pieces are paid like any sale, so start selling first; under your own name is fine.{" "}
                <Link href="/dashboard/user/become-seller" className="font-semibold text-primary underline-offset-4 hover:underline">
                  Sell your work
                </Link>
              </p>
            )}
            {canSell && <Controller
              control={form.control}
              name="commissionsOpen"
              render={({ field }) => (
                <Field orientation="horizontal" className="rounded-xl border p-4">
                  <FieldContent>
                    <FieldLabel htmlFor="commissions-open">Open for custom pieces</FieldLabel>
                    <FieldDescription>
                      People can ask you to make something new just for them. Requests arrive as messages, even from people you do not follow. When the piece is finished, offer it in the conversation and they collect it through checkout.
                    </FieldDescription>
                  </FieldContent>
                  <Switch id="commissions-open" checked={field.value} onCheckedChange={field.onChange} />
                </Field>
              )}
            />}
            {canSell && commissionsOpen && (
              <TextField
                control={form.control}
                name="commissionsNote"
                label="What you take on"
                multiline
                placeholder="For example: small watercolours of homes and gardens, up to A3, from 6,000 taka, about three weeks."
              />
            )}
          </>
        )}
        <FieldSeparator>Private details</FieldSeparator>
        <p className="-mt-2 text-sm text-muted-foreground">
          Signed in as <span className="font-semibold text-foreground">{profile.email}</span>. Your phone and address are only shared with a studio when you place an order.
        </p>
        <TextField control={form.control} name="phone" label="Mobile number" placeholder="01712345678" autoComplete="tel" />
        <TextField control={form.control} name="city" label="City" placeholder="Dhaka" description="You can hide your city from your profile in Settings." />
        <TextField control={form.control} name="address" label="Delivery address" placeholder="House, road, area" autoComplete="street-address" />
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save profile"}
        </Button>
      </FieldGroup>
    </form>
  );
}
