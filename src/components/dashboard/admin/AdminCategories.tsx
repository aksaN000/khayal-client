"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FolderTree, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { TableToolbar } from "@/components/dashboard/table";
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
import { cn } from "@/lib/utils";

const SHOW = [
  { value: "all", label: "All" },
  { value: "public", label: "Public" },
  { value: "hidden", label: "Hidden" },
  { value: "suggested", label: "Suggested by artists" },
] as const;
type Show = (typeof SHOW)[number]["value"];

const isSuggestion = (category: Category) => Boolean(category.suggested) && !category.isActive;
const matches: Record<Show, (category: Category) => boolean> = {
  all: () => true,
  public: (category) => category.isActive,
  hidden: (category) => !category.isActive && !isSuggestion(category),
  suggested: isSuggestion,
};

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
  const [query, setQuery] = useState("");
  const params = useSearchParams();
  const router = useRouter();
  const show = (SHOW.some((tab) => tab.value === params.get("show")) ? params.get("show") : "all") as Show;
  const term = query.trim().toLowerCase();
  const rows = (data ?? []).filter((category) => matches[show](category) && (!term || category.name.toLowerCase().includes(term) || category.description.toLowerCase().includes(term)));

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter categories">
          {SHOW.map((tab) => {
            const count = data?.filter(matches[tab.value]).length;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={show === tab.value}
                onClick={() => router.replace(tab.value === "all" ? "?" : `?show=${tab.value}`, { scroll: false })}
                className={cn("rounded-full border px-4 py-1.5 text-sm", show === tab.value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40")}
              >
                {tab.label}
                {count !== undefined && <span className="ml-1.5 opacity-70">{count}</span>}
              </button>
            );
          })}
        </div>
        <Button className="h-11 w-fit rounded-full px-6" onClick={() => setCreating(true)}>
          <Plus /> New category
        </Button>
      </div>
      <label className="relative w-full max-w-sm">
        <span className="sr-only">Search categories</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search categories"
          className="h-11 w-full rounded-full border bg-background pl-10 pr-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      {show === "suggested" && (
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Artists suggest a category when none fits their work. It stays hidden until you approve one of its works or switch it on here. Rename it if the wording needs care, or delete it once it has no works.
        </p>
      )}
      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <div className="h-64 animate-pulse bg-soft" />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title={data.length === 0 ? "No categories yet" : "Nothing matches"}
          text={data.length === 0 ? "Create the first category so artists can file their works." : show === "suggested" && !term ? "No artist has suggested a new category." : "Try another word or filter."}
        />
      ) : (
        <>
        <TableToolbar page={1} limit={rows.length} total={rows.length} noun="categories" hint={false} />
        <div className="overflow-x-auto border bg-card">
          <table className="w-full min-w-[720px] text-left text-[15px]">
            <thead className="border-b text-sm text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Works</th>
                <th className="px-4 py-3 font-medium">Visible</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((category) => (
                <tr key={category._id}>
                  <td className="px-4 py-3">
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
                  <td className="px-4 py-3">
                    {category.availableCount} live
                    <span className="text-muted-foreground"> / {category.listingCount} total</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Switch checked={category.isActive} onCheckedChange={() => toggle(category)} aria-label={`${category.name} visible`} />
                      {isSuggestion(category) ? <StatusBadge tone="info">Suggested by an artist</StatusBadge> : !category.isActive && <StatusBadge tone="muted">Hidden</StatusBadge>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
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
        </>
      )}
      <CategoryDialog category={editing} open={creating || Boolean(editing)} onClose={() => { setEditing(null); setCreating(false); }} onSaved={reload} />
    </div>
  );
}
