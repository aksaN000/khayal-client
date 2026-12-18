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
import { useSession } from "@/lib/auth-client";
import { sendJson } from "@/lib/use-api";

const schema = z.object({
  businessName: z.string().trim().max(80, "Keep the studio name under 80 characters"),
  businessDescription: z.string().trim().min(40, "Write at least 40 characters about your work").max(1000, "Keep it under 1000 characters"),
  nidOrDocument: z.string(),
  authorshipProof: z.array(z.string()).max(6),
  portfolioUrl: z.union([z.url("Enter a valid link"), z.literal("")]),
});

type Values = z.infer<typeof schema>;

export default function ApplicationForm({ type, verified, defaultName }: { type: "verify" | "shop"; verified: boolean; defaultName: string }) {
  const router = useRouter();
  const { refetch } = useSession();
  const needsProof = !verified;
  const form = useForm<Values>({
    resolver: zodResolver(
      schema.superRefine((value, ctx) => {
        if (type === "shop" && value.businessName.length < 2) ctx.addIssue({ code: "custom", path: ["businessName"], message: "Enter your studio name" });
        if (needsProof && !z.url().safeParse(value.nidOrDocument).success) ctx.addIssue({ code: "custom", path: ["nidOrDocument"], message: "Upload a photo of your NID or another ID document" });
        if (needsProof && value.authorshipProof.length < 2) ctx.addIssue({ code: "custom", path: ["authorshipProof"], message: "Add at least 2 photos of your work in progress or your studio" });
      }),
    ),
    defaultValues: { businessName: type === "shop" ? defaultName : "", businessDescription: "", nidOrDocument: "", authorshipProof: [], portfolioUrl: "" },
  });

  const onSubmit = async (values: Values) => {
    try {
      await sendJson("/seller-applications", "POST", {
        type,
        ...(type === "shop" ? { businessName: values.businessName } : {}),
        businessDescription: values.businessDescription,
        ...(needsProof ? { nidOrDocument: values.nidOrDocument, authorshipProof: values.authorshipProof } : {}),
        portfolioUrl: values.portfolioUrl,
      });
      toast.success(type === "verify" ? "Your verification request was sent. We usually reply within two days." : "Your shop application was sent. We usually reply within two days.");
      await refetch();
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        {type === "shop" && (
          <TextField control={form.control} name="businessName" label="Studio name" placeholder="e.g. Nodi Studio" description="The name your shop sells under. Use your own name if you work alone." />
        )}
        <TextField
          control={form.control}
          name="businessDescription"
          label="Artist statement"
          multiline
          placeholder={type === "shop" ? "What do you make, how, and why? Collectors read this on your studio page." : "What do you make, how, and why? People read this on your profile."}
        />
        {needsProof && (
          <>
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
          </>
        )}
        <TextField control={form.control} name="portfolioUrl" label="Portfolio or social link (optional)" type="url" placeholder="https://" />
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Sending..." : type === "verify" ? "Ask to be verified" : "Apply for a shop"}
        </Button>
      </FieldGroup>
    </form>
  );
}
