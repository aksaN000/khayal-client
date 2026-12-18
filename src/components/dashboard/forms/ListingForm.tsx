"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ArtworkImagesField from "@/components/forms/ArtworkImagesField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { type Category, CONDITION_LABEL, type Condition, type Listing } from "@/lib/listing";
import { sendJson } from "@/lib/use-api";

const year = new Date().getFullYear();
const num = (message: string) => z.number({ error: message });

const schema = z
  .object({
    title: z.string().trim().min(3, "The title must be at least 3 characters").max(100),
    description: z.string().trim().min(20, "Describe the work in at least 20 characters").max(3000),
    images: z
      .array(z.object({ url: z.string(), thumb: z.string().optional(), width: z.number().optional(), height: z.number().optional() }))
      .min(1, "Add at least one photo of the work"),
    categoryId: z.string().min(1, "Choose a category"),
    condition: z.enum(["new", "like-new", "used", "refurbished"]),
    kind: z.enum(["original", "print"]),
    medium: z.string().trim().min(2, "Enter the medium, for example acrylic on canvas").max(80),
    widthCm: num("Enter the width").positive("Width must be more than 0").max(1000),
    heightCm: num("Enter the height").positive("Height must be more than 0").max(1000),
    depthCm: z.number().positive().max(500).nullable(),
    year: z.number().int().min(1500, "Enter a real year").max(year, "The year cannot be in the future").nullable(),
    framed: z.boolean(),
    edition: z.string().trim(),
    price: num("Enter a price").int("Use a whole number of taka").min(100, "The price must be at least 100 taka").max(10_000_000),
    deliveryFee: num("Enter the delivery fee").int().min(0).max(5000),
    location: z.string().trim().min(2, "Enter where the work is").max(60),
  })
  .refine((value) => value.kind === "original" || /^\d+\s*\/\s*\d+$/.test(value.edition), {
    message: "Write the edition like 7/25",
    path: ["edition"],
  });

type Values = z.infer<typeof schema>;

const CONDITIONS = Object.entries(CONDITION_LABEL) as [Condition, string][];

function SelectField({ id, label, children, error, description }: { id: string; label: string; children: React.ReactNode; error?: { message?: string }; description?: string }) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      {description && !error && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[error]} />
    </Field>
  );
}

const selectClass = "h-11 w-full rounded-xl border bg-background px-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function ListingForm({ categories, listing, defaultLocation }: { categories: Category[]; listing?: Listing; defaultLocation?: string }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: listing?.title ?? "",
      description: listing?.description ?? "",
      images: listing?.images ?? [],
      categoryId: listing?.categoryId ?? "",
      condition: listing?.condition ?? "new",
      kind: listing?.kind ?? "original",
      medium: listing?.medium ?? "",
      widthCm: listing?.widthCm ?? (undefined as unknown as number),
      heightCm: listing?.heightCm ?? (undefined as unknown as number),
      depthCm: listing?.depthCm ?? null,
      year: listing?.year ?? year,
      framed: listing?.framed ?? false,
      edition: listing?.edition ?? "",
      price: listing?.price ?? (undefined as unknown as number),
      deliveryFee: listing?.deliveryFee ?? 150,
      location: listing?.location ?? defaultLocation ?? "",
    },
  });
  const kind = form.watch("kind");
  const price = form.watch("price");

  const onSubmit = async (values: Values) => {
    const body = { ...values, edition: values.kind === "print" ? values.edition.replace(/\s/g, "") : null };
    try {
      if (listing) {
        await sendJson(`/listings/${listing._id}`, "PATCH", body);
        toast.success(listing.status === "approved" ? "Saved. If you changed the work itself, it goes back for a quick review." : "Your changes were saved");
      } else {
        await sendJson("/listings", "POST", body);
        toast.success("Your work was sent for review. We usually check new works within two days.");
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="max-w-3xl border bg-card p-6 sm:p-8">
      <FieldGroup>
        <Controller
          control={form.control}
          name="images"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Photos of the work</FieldLabel>
              <ArtworkImagesField value={field.value} onChange={field.onChange} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <TextField control={form.control} name="title" label="Title" placeholder="Monsoon over the Buriganga" />
        <TextField control={form.control} name="description" label="About this work" multiline placeholder="What inspired it, how you made it, anything a collector should know." />

        <div className="grid gap-5 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="categoryId"
            render={({ field, fieldState }) => (
              <SelectField id="categoryId" label="Category" error={fieldState.error}>
                <select id="categoryId" {...field} className={selectClass}>
                  <option value="">Choose a category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </SelectField>
            )}
          />
          <Controller
            control={form.control}
            name="kind"
            render={({ field }) => (
              <SelectField id="kind" label="Type of work">
                <select id="kind" {...field} className={selectClass}>
                  <option value="original">One original work</option>
                  <option value="print">A numbered print</option>
                </select>
              </SelectField>
            )}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField control={form.control} name="medium" label="Medium" placeholder="Acrylic on canvas" />
          <Controller
            control={form.control}
            name="condition"
            render={({ field }) => (
              <SelectField id="condition" label="Condition" description="Fresh from the studio means it has never had an owner.">
                <select id="condition" {...field} className={selectClass}>
                  {CONDITIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </SelectField>
            )}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-4">
          <TextField control={form.control} name="widthCm" label="Width (cm)" type="number" min={1} />
          <TextField control={form.control} name="heightCm" label="Height (cm)" type="number" min={1} />
          <TextField control={form.control} name="depthCm" label="Depth (cm)" type="number" min={0} description="Optional" />
          <TextField control={form.control} name="year" label="Year made" type="number" min={1500} />
        </div>

        <div className="grid items-end gap-5 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="framed"
            render={({ field }) => (
              <Field orientation="horizontal" className="h-11 items-center">
                <Switch id="framed" checked={field.value} onCheckedChange={field.onChange} />
                <FieldLabel htmlFor="framed">The work is framed</FieldLabel>
              </Field>
            )}
          />
          {kind === "print" && <TextField control={form.control} name="edition" label="Edition number" placeholder="7/25" />}
        </div>

        <FieldSeparator>Price and delivery</FieldSeparator>
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField control={form.control} name="price" label="Price (৳)" type="number" min={100} />
          <TextField control={form.control} name="deliveryFee" label="Delivery fee (৳)" type="number" min={0} />
          <TextField control={form.control} name="location" label="Ships from" placeholder="Dhaka" />
        </div>
        {Number(price) > 0 && (
          <p className="bg-soft px-4 py-3 text-sm text-muted-foreground">
            You receive <span className="font-semibold text-foreground">৳{Math.round(Number(price) * 0.88).toLocaleString("en-IN")}</span> after the 12% Khayal fee.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="h-12 rounded-full px-8 text-base" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : listing ? "Save changes" : "Send for review"}
          </Button>
          <Button type="button" variant="ghost" className="h-12 rounded-full" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
