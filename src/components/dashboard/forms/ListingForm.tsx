"use client";

import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { studioIdFrom, workspaceBase } from "@/lib/workspace";
import CreditField, { type Credit } from "./CreditField";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ArtworkImagesField from "@/components/forms/ArtworkImagesField";
import DraftWithRubai from "./DraftWithRubai";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { type Category, CONDITION_LABEL, type Condition, type Listing } from "@/lib/listing";
import { sendJson } from "@/lib/use-api";
import { extractPalette } from "@/components/art/inspector/palette";

const year = new Date().getFullYear();
const NEW_CATEGORY = "__new__";
const CATEGORY_NAME = /^[\p{L}\p{N}][\p{L}\p{N} &,'-]*$/u;

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const sameCategory = (a: string, b: string) => a === b || a.replace(/s$/, "") === b.replace(/s$/, "");
const num = (message: string) => z.number({ error: message });

const schema = z
  .object({
    title: z.string().trim().min(3, "The title must be at least 3 characters").max(100),
    description: z.string().trim().min(20, "Describe the work in at least 20 characters").max(3000),
    images: z
      .array(z.object({ url: z.string(), thumb: z.string().optional(), zoom: z.string().optional(), width: z.number().optional(), height: z.number().optional(), alt: z.string().max(200).optional() }))
      .min(1, "Add at least one photo of the work"),
    categoryId: z.string().min(1, "Choose a category"),
    newCategory: z.string().trim(),
    condition: z.enum(["new", "like-new", "used", "refurbished"]),
    kind: z.enum(["original", "print"]),
    medium: z.string().trim().min(2, "Enter the medium, for example acrylic on canvas").max(80),
    widthCm: num("Enter the width").positive("Width must be more than 0").max(1000),
    heightCm: num("Enter the height").positive("Height must be more than 0").max(1000),
    depthCm: z.number().positive().max(500).nullable(),
    year: z.number().int().min(1500, "Enter a real year").max(year, "The year cannot be in the future").nullable(),
    framed: z.boolean(),
    editionSize: z.number().int("Use a whole number").min(2, "An edition has at least 2 prints").max(500, "Keep the edition to 500 prints or fewer").nullable(),
    price: num("Enter a price").int("Use a whole number of taka").min(100, "The price must be at least 100 taka").max(10_000_000),
    deliveryFee: num("Enter the delivery fee").int().min(0).max(5000),
    location: z.string().trim().min(2, "Enter where the work is").max(60),
  })
  .refine((value) => value.kind === "original" || Boolean(value.editionSize), {
    message: "Enter how many prints are in the edition",
    path: ["editionSize"],
  })
  .superRefine((value, ctx) => {
    if (value.categoryId !== NEW_CATEGORY) return;
    if (value.newCategory.length < 3 || value.newCategory.length > 40) ctx.addIssue({ code: "custom", message: "The category name must be 3 to 40 characters", path: ["newCategory"] });
    else if (!CATEGORY_NAME.test(value.newCategory)) ctx.addIssue({ code: "custom", message: "Use letters, numbers, spaces and & , ' - only", path: ["newCategory"] });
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

const selectClass = "h-11 w-full rounded-full border border-foreground/35 bg-background px-4 text-base outline-none md:text-sm focus-visible:ring-2 focus-visible:ring-ring";

export default function ListingForm({ categories, listing, defaultLocation }: { categories: Category[]; listing?: Listing; defaultLocation?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: listing?.title ?? "",
      description: listing?.description ?? "",
      images: listing?.images ?? [],
      categoryId: listing?.categoryId ?? "",
      newCategory: "",
      condition: listing?.condition ?? "new",
      kind: listing?.kind ?? "original",
      medium: listing?.medium ?? "",
      widthCm: listing?.widthCm ?? (undefined as unknown as number),
      heightCm: listing?.heightCm ?? (undefined as unknown as number),
      depthCm: listing?.depthCm ?? null,
      year: listing?.year ?? year,
      framed: listing?.framed ?? false,
      editionSize: listing?.editionSize ?? 25,
      price: listing?.price ?? (undefined as unknown as number),
      deliveryFee: listing?.deliveryFee ?? 150,
      location: listing?.location ?? defaultLocation ?? "",
    },
  });
  const studioId = studioIdFrom(pathname);
  const [credit, setCredit] = useState<Credit>(listing?.credit ?? null);
  const [creditChanged, setCreditChanged] = useState(false);
  const kind = form.watch("kind");
  const images = form.watch("images");
  const price = form.watch("price");
  const categoryId = form.watch("categoryId");
  const newCategory = form.watch("newCategory");
  const typedSlug = slugify(newCategory ?? "");
  const match = categoryId === NEW_CATEGORY && typedSlug.length >= 3 ? categories.find((category) => sameCategory(category.slug, typedSlug)) : undefined;
  const options = [...categories.map((category) => ({ value: category._id, label: category.name }))];
  if (listing && !categories.some((category) => category._id === listing.categoryId)) {
    options.push({ value: listing.categoryId, label: `${listing.category.name} (suggested, waiting for review)` });
  }

  useUnsavedWarning(form.formState.isDirty && !form.formState.isSubmitSuccessful);

  const onSubmit = async (values: Values) => {
    const { newCategory: suggested, categoryId: chosen, ...rest } = values;
    const all: Record<string, unknown> = {
      ...rest,
      editionSize: values.kind === "print" ? values.editionSize : null,
      ...(chosen === NEW_CATEGORY ? { newCategory: suggested } : { categoryId: chosen }),
      ...(studioId ? { credit } : {}),
    };
    const dirtyImages = Boolean((form.formState.dirtyFields as Record<string, unknown>).images);
    // the first photo's main colours let people find the work by colour; a photo that cannot be read just goes without
    if (!listing || dirtyImages) {
      const cover = values.images[0];
      all.palette = cover
        ? await extractPalette(cover.thumb ?? cover.url)
            .then((swatches) => swatches.map(({ hex, share }) => ({ hex, share: Math.round(share * 1000) / 1000 })))
            .catch(() => null)
        : null;
    }
    try {
      if (listing) {
        const dirty: Record<string, unknown> = { ...form.formState.dirtyFields, palette: dirtyImages };
        const changed = Object.fromEntries(
          Object.entries(all).filter(
            ([key]) => dirty[key] || (key === "editionSize" && dirty.kind) || (key === "newCategory" && dirty.categoryId) || (key === "categoryId" && dirty.categoryId) || (key === "credit" && creditChanged),
          ),
        );
        if (Object.keys(changed).length === 0) {
          toast.info("Nothing was changed");
          return;
        }
        const result = await sendJson<Listing>(`/listings/${listing._id}`, "PATCH", changed);
        toast.success(
          result.status === "pending" && listing.status === "approved"
            ? "Saved. You changed the work itself, so it goes back for a quick review."
            : "Your changes were saved",
        );
      } else {
        await sendJson("/listings", "POST", all);
        toast.success(
          chosen === NEW_CATEGORY && !match
            ? `Your work was sent for review. "${suggested}" becomes a public category once it is approved.`
            : "Your work was sent for review. We usually check new works within two days.",
        );
      }
      router.push(`${workspaceBase(pathname)}/listings`);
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
        <div className="flex flex-col gap-2">
          <TextField control={form.control} name="description" label="About this work" multiline placeholder="What inspired it, how you made it, anything a collector should know." />
          <DraftWithRubai
            images={images.map((image) => ({ url: image.url, thumb: image.thumb }))}
            getFacts={() => {
              const values = form.getValues();
              const category = values.categoryId === NEW_CATEGORY ? values.newCategory : categories.find((item) => item._id === values.categoryId)?.name;
              return {
                title: values.title?.trim() || undefined,
                kind: values.kind,
                editionSize: values.kind === "print" ? values.editionSize : null,
                medium: values.medium?.trim() || undefined,
                widthCm: values.widthCm || null,
                heightCm: values.heightCm || null,
                year: values.year || null,
                framed: values.framed,
                category: category?.trim() || undefined,
              };
            }}
            onDraft={({ description, altText, title: suggested }) => {
              const before = { description: form.getValues("description"), images: form.getValues("images"), title: form.getValues("title") };
              form.setValue("description", description, { shouldDirty: true, shouldValidate: true });
              form.setValue("images", images.map((image, i) => (i === 0 ? { ...image, alt: altText } : image)), { shouldDirty: true });
              if (suggested && !before.title?.trim()) form.setValue("title", suggested, { shouldDirty: true, shouldValidate: true });
              return () => {
                form.setValue("description", before.description, { shouldDirty: true, shouldValidate: true });
                form.setValue("images", before.images, { shouldDirty: true });
                form.setValue("title", before.title, { shouldDirty: true });
              };
            }}
          />
          {images[0]?.alt && <p className="text-xs text-muted-foreground">Alt text for the first photo: {images[0].alt}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="categoryId"
            render={({ field, fieldState }) => (
              <SelectField id="categoryId" label="Category" error={fieldState.error}>
                <select id="categoryId" {...field} className={selectClass}>
                  <option value="">Choose a category</option>
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                  <option value={NEW_CATEGORY}>+ Suggest a new category</option>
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

        {categoryId === NEW_CATEGORY && (
          <div className="flex flex-col gap-2 border-l-2 border-primary/40 pl-4">
            <TextField
              control={form.control}
              name="newCategory"
              label="New category name"
              placeholder="Shola pith craft"
              description="No category fits? Name a new one. Our team reviews it together with your work, and it becomes public once the work is approved."
            />
            {match && (
              <p className="text-sm text-muted-foreground">
                That matches <span className="font-semibold text-foreground">{match.name}</span>, so your work will go there.
              </p>
            )}
          </div>
        )}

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

        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-5">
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
          {kind === "print" && (
            <TextField
              control={form.control}
              name="editionSize"
              label="Prints in the edition"
              type="number"
              min={2}
              description={
                listing?.kind === "print" && listing.editionSize
                  ? `${listing.editionSize - listing.stock} of the edition already gone, counting prints sold before or outside Khayal. Each buyer gets the next number.`
                  : "Each buyer gets the next number, like 1/25, 2/25."
              }
            />
          )}
        </div>

        {studioId && (
          <CreditField
            studioId={studioId}
            value={credit}
            onChange={(next) => {
              setCredit(next);
              setCreditChanged(true);
            }}
          />
        )}

        <FieldSeparator>Price and delivery</FieldSeparator>
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-5">
          <TextField control={form.control} name="price" label="Price (৳)" type="number" min={100} />
          <TextField control={form.control} name="deliveryFee" label="Delivery fee (৳)" type="number" min={0} />
          <div className="col-span-2 sm:col-span-1">
            <TextField control={form.control} name="location" label="Ships from" placeholder="Dhaka" />
          </div>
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
