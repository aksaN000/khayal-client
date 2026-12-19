"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ImageField from "@/components/forms/ImageField";
import PhotoListField from "@/components/forms/PhotoListField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useSession } from "@/lib/auth-client";
import { sendJson } from "@/lib/use-api";
import { cn } from "@/lib/utils";

const schema = z.object({
  sellAs: z.enum(["self", "studio"]),
  businessName: z.string().trim().max(80, "Keep the studio name under 80 characters"),
  businessDescription: z.string().trim().min(40, "Write at least 40 characters about your work").max(1000, "Keep it under 1000 characters"),
  nidOrDocument: z.string(),
  authorshipProof: z.array(z.string()).max(6),
  portfolioUrl: z.union([z.url("Enter a valid link"), z.literal("")]),
});

type Values = z.infer<typeof schema>;

export default function ApplicationForm({ type, verified, defaultName, studioOnly = false }: { type: "verify" | "shop"; verified: boolean; defaultName: string; studioOnly?: boolean }) {
  const router = useRouter();
  const { refetch } = useSession();
  const needsProof = !verified;
  const form = useForm<Values>({
    resolver: zodResolver(
      schema.superRefine((value, ctx) => {
        if (type === "shop" && value.sellAs === "studio" && value.businessName.length < 2) ctx.addIssue({ code: "custom", path: ["businessName"], message: "Enter your studio name" });
        if (needsProof && !z.url().safeParse(value.nidOrDocument).success) ctx.addIssue({ code: "custom", path: ["nidOrDocument"], message: "Upload a photo of your NID or another ID document" });
        if (needsProof && value.authorshipProof.length < 2) ctx.addIssue({ code: "custom", path: ["authorshipProof"], message: "Add at least 2 photos of your work in progress or your studio" });
      }),
    ),
    defaultValues: { sellAs: studioOnly ? "studio" : "self", businessName: "", businessDescription: "", nidOrDocument: "", authorshipProof: [], portfolioUrl: "" },
  });

  const sellAs = useWatch({ control: form.control, name: "sellAs" });

  const onSubmit = async (values: Values) => {
    try {
      await sendJson("/seller-applications", "POST", {
        type,
        ...(type === "shop" ? { sellAs: values.sellAs, ...(values.sellAs === "studio" ? { businessName: values.businessName } : {}) } : {}),
        businessDescription: values.businessDescription,
        ...(needsProof ? { nidOrDocument: values.nidOrDocument, authorshipProof: values.authorshipProof } : {}),
        portfolioUrl: values.portfolioUrl,
      });
      toast.success(type === "verify" ? "Your verification request was sent. We usually reply within two days." : studioOnly ? "Your studio application was sent. We usually reply within two days." : "Your shop application was sent. We usually reply within two days.");
      await refetch();
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-2xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        {type === "shop" && !studioOnly && (
          <Controller
            control={form.control}
            name="sellAs"
            render={({ field }) => (
              <Field>
                <FieldLabel>Sell under</FieldLabel>
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Sell under">
                  {(
                    [
                      ["self", `My own name (${defaultName})`, "Your works sit on your artist profile. Best if you make and sell your own work."],
                      ["studio", "A studio", "Its own page and a team you invite. Best for print studios, workshops, galleries or a brand."],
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
                <FieldDescription>You can open a studio later from Studios and still sell under your own name.</FieldDescription>
              </Field>
            )}
          />
        )}
        {type === "shop" && sellAs === "studio" && (
          <TextField control={form.control} name="businessName" label="Studio name" placeholder="e.g. Nodi Print Studio" />
        )}
        <TextField
          control={form.control}
          name="businessDescription"
          label="Artist statement"
          multiline
          placeholder={type === "shop" ? "What do you make, how, and why? Collectors read this on your shop." : "What do you make, how, and why? People read this on your profile."}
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
