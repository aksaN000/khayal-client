"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import PhotoListField from "@/components/forms/PhotoListField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { sendJson } from "@/lib/use-api";

const schema = z.object({
  businessName: z.string().trim().min(2, "Enter your studio name").max(80),
  businessDescription: z.string().trim().min(40, "Write at least 40 characters about your work").max(1000, "Keep it under 1000 characters"),
  nidOrDocument: z.url("Upload a photo of your NID or another ID document"),
  authorshipProof: z.array(z.string()).min(2, "Add at least 2 photos of your work in progress or your studio").max(6),
  portfolioUrl: z.union([z.url("Enter a valid link"), z.literal("")]),
});

type Values = z.infer<typeof schema>;

export default function ApplicationForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { businessName: defaultName, businessDescription: "", nidOrDocument: "", authorshipProof: [], portfolioUrl: "" },
  });

  const onSubmit = async (values: Values) => {
    try {
      await sendJson("/seller-applications", "POST", values);
      toast.success("Your application was sent. We usually reply within two days.");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <TextField control={form.control} name="businessName" label="Studio name" placeholder="e.g. Nodi Studio" description="Use your own name if you work alone." />
        <TextField
          control={form.control}
          name="businessDescription"
          label="Artist statement"
          multiline
          placeholder="What do you make, how, and why? Collectors read this on your studio page."
        />
        <ImageField control={form.control} name="nidOrDocument" label="NID or other ID" allowLink={false} description="Only our review team sees this." />
        <Controller
          control={form.control}
          name="authorshipProof"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Proof of your own work</FieldLabel>
              <FieldDescription>Photos of a work in progress, your studio, or you with your work. At least 2.</FieldDescription>
              <PhotoListField value={field.value} onChange={field.onChange} max={6} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <TextField control={form.control} name="portfolioUrl" label="Portfolio or social link (optional)" type="url" placeholder="https://" />
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Sending..." : "Send my application"}
        </Button>
      </FieldGroup>
    </form>
  );
}
