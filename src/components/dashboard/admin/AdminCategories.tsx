"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EmptyState, StatusBadge } from "@/components/dashboard/ui";
import ImageField from "@/components/forms/ImageField";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { Category } from "@/lib/listing";
import { useApiData } from "@/lib/use-api-data";
import { sendJson } from "@/lib/use-api";

const isSuggestion = (category: Category) => Boolean(category.suggested) && !category.isActive;

const schema = z.object({
  name: z.string().trim().min(2, "The name must be at least 2 characters").max(50),
  description: z.string().trim().max(300, "Keep it under 300 characters"),
  image: z.url("Add a cover image or paste a link"),
});

type Values = z.infer<typeof schema>;

function CategoryDialog({ category, open, onClose, onSaved }: { category: Category | null; open: boolean; onClose: () => void; onSaved: () => void }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: { name: category?.name ?? "", description: category?.description ?? "", image: category?.image ?? "" },
  });

  const onSubmit = async (values: Values) => {
    try {
      if (category) await sendJson(`/categories/${category._id}`, "PATCH", values);
      else await sendJson("/categories", "POST", values);
      toast.success(category ? "Category updated" : "Category created");
      onSaved();
      onClose();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? `Edit ${category.name}` : "New category"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <TextField control={form.control} name="name" label="Name" placeholder="Rickshaw Art" />
            <TextField control={form.control} name="description" label="Short description" multiline />
            <ImageField control={form.control} name="image" label="Cover image" />
            <Button type="submit" className="rounded-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save category"}
            </Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCategories() {
  const { data, error, reload } = useApiData<Category[]>("/categories?all=true");
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);

  const toggle = async (category: Category) => {
    try {
      await sendJson(`/categories/${category._id}`, "PATCH", { isActive: !category.isActive });
      toast.success(category.isActive ? `${category.name} is hidden from visitors` : isSuggestion(category) ? `${category.name} is now a public category` : `${category.name} is visible again`);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const remove = async (category: Category) => {
    try {
      await sendJson(`/categories/${category._id}`, "DELETE");
      toast.success(`${category.name} was deleted`);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Button className="h-11 w-fit rounded-full px-6" onClick={() => setCreating(true)}>
        <Plus /> New category
      </Button>
      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : data.length === 0 ? (
        <EmptyState icon={FolderTree} title="No categories yet" text="Create the first category so artists can file their works." />
      ) : (
        <div className="scroll-shade-x overflow-x-auto border bg-card">
          {/* on a phone each row restacks: the category on top, its count and visibility under it, actions on the right */}
          <table className="w-full text-left text-[15px] md:min-w-[720px]">
            <thead className="border-b text-sm text-muted-foreground max-md:hidden">
              <tr>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Works</th>
                <th className="px-4 py-3 font-medium">Visible</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[...data.filter(isSuggestion), ...data.filter((category) => !isSuggestion(category))].map((category) => (
                <tr key={category._id} className="max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-3 max-md:gap-y-2 max-md:p-4">
                  <td className="px-4 py-3 max-md:col-span-2 max-md:p-0">
                    <div className="flex items-center gap-3">
                      <span className="relative size-12 shrink-0 bg-mat">
                        {category.image && <Image src={category.image} alt="" fill sizes="48px" className="object-contain p-1" />}
                      </span>
                      <span className="min-w-0">
                        {category.isActive ? (
                          <Link href={`/categories/${category.slug}`} className="block font-medium hover:underline">
                            {category.name}
                          </Link>
                        ) : (
                          <span className="block font-medium">{category.name}</span>
                        )}
                        <span className="block max-w-md truncate text-xs text-muted-foreground">{category.description}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm max-md:col-start-1 max-md:p-0 md:text-[15px]">
                    {category.availableCount} live
                    <span className="text-muted-foreground"> / {category.listingCount} total</span>
                  </td>
                  <td className="px-4 py-3 max-md:col-start-1 max-md:p-0">
                    <div className="flex items-center gap-2">
                      <Switch checked={category.isActive} onCheckedChange={() => toggle(category)} aria-label={`${category.name} visible`} />
                      {isSuggestion(category) ? <StatusBadge tone="info">Suggested by an artist</StatusBadge> : !category.isActive && <StatusBadge tone="muted">Hidden</StatusBadge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 max-md:col-start-2 max-md:row-span-2 max-md:row-start-2 max-md:self-center max-md:p-0">
                    <div className="flex justify-end gap-1">
                      <button type="button" aria-label={`Edit ${category.name}`} onClick={() => setEditing(category)} className="flex size-9 items-center justify-center rounded-full hover:bg-soft">
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => remove(category)}
                        disabled={category.listingCount > 0}
                        title={category.listingCount > 0 ? "Categories with works cannot be deleted. Hide it instead." : undefined}
                        className="flex size-9 items-center justify-center rounded-full text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <CategoryDialog category={editing} open={creating || Boolean(editing)} onClose={() => { setEditing(null); setCreating(false); }} onSaved={reload} />
    </div>
  );
}
