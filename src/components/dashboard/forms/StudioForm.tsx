"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { sendJson } from "@/lib/use-api";

const schema = z
  .object({
  sellAs: z.enum(["self", "studio"]),
  businessName: z.string().trim().max(80, "Keep the studio name under 80 characters"),
  businessDescription: z.string().trim().max(1000, "Keep it under 1000 characters"),
  coverImage: z.union([z.url(), z.literal("")]),
  })
  .refine((value) => value.sellAs === "self" || value.businessName.length >= 2, { message: "Enter your studio name", path: ["businessName"] });

type Values = z.infer<typeof schema>;

export default function StudioForm({ studio, ownName }: { studio: { businessName?: string | null; businessDescription?: string | null; coverImage?: string | null }; ownName: string }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { sellAs: studio.businessName ? "studio" : "self", businessName: studio.businessName ?? "", businessDescription: studio.businessDescription ?? "", coverImage: studio.coverImage ?? "" },
  });

  const sellAs = useWatch({ control: form.control, name: "sellAs" });

  const onSubmit = async (values: Values) => {
    try {
      await sendJson("/users/me", "PATCH", {
        businessName: values.sellAs === "studio" ? values.businessName : null,
        businessDescription: values.businessDescription.trim() || null,
        coverImage: values.coverImage || null,
      });
      toast.success(values.sellAs === "studio" ? "Your studio page was saved" : "You now sell under your own name");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <Controller
          control={form.control}
          name="sellAs"
          render={({ field }) => (
            <Field>
              <FieldLabel>Sell under</FieldLabel>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Sell under">
                {(
                  [
                    ["self", `My own name (${ownName})`, "Your works, sold out editions and reviews live on your artist profile."],
                    ["studio", "A studio name", "A separate studio page is your shop, and you can post as the studio."],
                  ] as const
                ).map(([value, title, text]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={field.value === value}
                    onClick={() => field.onChange(value)}
                    className={cn("rounded-xl border p-4 text-left", field.value === value ? "border-primary bg-primary/5" : "hover:border-foreground/30")}
                  >
                    <span className="block font-semibold">{title}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
                  </button>
                ))}
              </div>
              <FieldDescription>Switching keeps your works, orders and reviews. They show under whichever name you choose.</FieldDescription>
            </Field>
          )}
        />
        {sellAs === "studio" && (
          <>
            <TextField control={form.control} name="businessName" label="Studio name" description="Shown on your works, studio page and studio posts." />
            <TextField
              control={form.control}
              name="businessDescription"
              label="About the studio"
              multiline
              placeholder="What the studio makes, how you print or frame, and what collectors can expect."
            />
            <ImageField control={form.control} name="coverImage" label="Studio cover" description="A wide photo or work shown at the top of your studio page." />
          </>
        )}
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save shop settings"}
        </Button>
      </FieldGroup>
    </form>
  );
}
