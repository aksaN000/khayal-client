"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { sendJson } from "@/lib/use-api";

const schema = z.object({
  businessName: z.string().trim().min(2, "Enter your studio name").max(80, "Keep the studio name under 80 characters"),
  businessDescription: z.string().trim().max(1000, "Keep it under 1000 characters"),
  coverImage: z.union([z.url(), z.literal("")]),
});

type Values = z.infer<typeof schema>;

export default function StudioForm({ studio }: { studio: { businessName?: string | null; businessDescription?: string | null; coverImage?: string | null } }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { businessName: studio.businessName ?? "", businessDescription: studio.businessDescription ?? "", coverImage: studio.coverImage ?? "" },
  });

  const onSubmit = async (values: Values) => {
    try {
      await sendJson("/users/me", "PATCH", {
        businessName: values.businessName,
        businessDescription: values.businessDescription.trim() || null,
        coverImage: values.coverImage || null,
      });
      toast.success("Your studio page was saved");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <TextField control={form.control} name="businessName" label="Studio name" description="Shown on your works, studio page and studio posts." />
        <TextField
          control={form.control}
          name="businessDescription"
          label="About the studio"
          multiline
          placeholder="What the studio makes, how you print or frame, and what collectors can expect."
        />
        <ImageField control={form.control} name="coverImage" label="Studio cover" description="A wide photo or work shown at the top of your studio page." />
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save studio page"}
        </Button>
      </FieldGroup>
    </form>
  );
}
