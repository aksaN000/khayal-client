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
import { refreshStudios } from "@/lib/studio";
import { sendJson } from "@/lib/use-api";

const shopSchema = z.object({
  businessDescription: z.string().trim().max(1000, "Keep it under 1000 characters"),
  coverImage: z.union([z.url(), z.literal("")]),
});

export function ShopForm({ shop }: { shop: { businessDescription?: string | null; coverImage?: string | null } }) {
  const router = useRouter();
  const form = useForm<z.infer<typeof shopSchema>>({
    resolver: zodResolver(shopSchema),
    defaultValues: { businessDescription: shop.businessDescription ?? "", coverImage: shop.coverImage ?? "" },
  });

  const onSubmit = async (values: z.infer<typeof shopSchema>) => {
    try {
      await sendJson("/users/me", "PATCH", { businessDescription: values.businessDescription.trim() || null, coverImage: values.coverImage || null });
      toast.success("Your shop was saved");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <TextField control={form.control} name="businessDescription" label="About your work" multiline placeholder="What you make, how you make it, and what collectors can expect." />
        <ImageField control={form.control} name="coverImage" label="Shop cover" description="A wide photo or work shown at the top of your works on your profile." />
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save shop"}
        </Button>
      </FieldGroup>
    </form>
  );
}

const studioSchema = z.object({
  name: z.string().trim().min(2, "The studio name needs at least 2 characters").max(80, "Keep the name under 80 characters"),
  description: z.string().trim().max(1000, "Keep it under 1000 characters"),
  city: z.string().trim().max(60),
  image: z.union([z.url(), z.literal("")]),
  coverImage: z.union([z.url(), z.literal("")]),
});

export function StudioProfileForm({ studio }: { studio: { _id: string; name: string; description: string | null; city: string | null; image: string | null; coverImage: string | null } }) {
  const router = useRouter();
  const form = useForm<z.infer<typeof studioSchema>>({
    resolver: zodResolver(studioSchema),
    defaultValues: { name: studio.name, description: studio.description ?? "", city: studio.city ?? "", image: studio.image ?? "", coverImage: studio.coverImage ?? "" },
  });

  const onSubmit = async (values: z.infer<typeof studioSchema>) => {
    try {
      await sendJson(`/studios/${studio._id}`, "PATCH", {
        name: values.name,
        description: values.description || null,
        city: values.city || null,
        image: values.image || null,
        coverImage: values.coverImage || null,
      });
      toast.success("The studio page was saved");
      refreshStudios();
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <TextField control={form.control} name="name" label="Studio name" description="Shown on the studio's works, page, posts and messages." />
        <TextField control={form.control} name="description" label="About the studio" multiline placeholder="What the studio makes, who works there, and what collectors can expect." />
        <TextField control={form.control} name="city" label="City" />
        <ImageField control={form.control} name="image" label="Logo" description="A square image shown beside the studio's name." />
        <ImageField control={form.control} name="coverImage" label="Cover" description="A wide photo or work shown at the top of the studio page." />
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save studio page"}
        </Button>
      </FieldGroup>
    </form>
  );
}
