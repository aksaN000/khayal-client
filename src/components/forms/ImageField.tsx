"use client";

import { ImageUp, Link2, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  allowLink?: boolean;
  round?: boolean;
};

export default function ImageField<T extends FieldValues>({ control, name, label, description, allowLink = true, round }: Props<T>) {
  const inputId = useId();
  const [mode, setMode] = useState<"upload" | "link">("upload");
  const [uploading, setUploading] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const handleFile = async (file?: File) => {
          if (!file) return;
          setUploading(true);
          try {
            field.onChange(await uploadImage(file));
            toast.success("Image uploaded");
          } catch (error) {
            toast.error((error as Error).message);
          } finally {
            setUploading(false);
          }
        };

        return (
          <Field data-invalid={fieldState.invalid}>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor={mode === "link" ? name : inputId}>{label}</FieldLabel>
              {allowLink && (
                <button
                  type="button"
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  onClick={() => setMode((m) => (m === "upload" ? "link" : "upload"))}
                >
                  {mode === "upload" ? <Link2 className="size-3.5" /> : <ImageUp className="size-3.5" />}
                  {mode === "upload" ? "Paste a link instead" : "Upload instead"}
                </button>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "relative flex size-20 shrink-0 items-center justify-center overflow-hidden border bg-muted",
                  round ? "rounded-full" : "rounded-xl",
                )}
              >
                {uploading ? (
                  <Loader2 className="size-5 animate-spin text-muted-foreground" />
                ) : field.value ? (
                  <Image src={field.value} alt="Selected" fill unoptimized sizes="96px" className="object-cover" />
                ) : (
                  <ImageUp className="size-6 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                {mode === "link" ? (
                  <Input
                    id={name}
                    type="url"
                    placeholder="https://..."
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid}
                  />
                ) : (
                  <label
                    htmlFor={inputId}
                    className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-3 text-sm font-medium transition hover:border-primary hover:text-primary"
                  >
                    <ImageUp className="size-4" /> {field.value ? "Choose another image" : "Choose an image"}
                    <input
                      id={inputId}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => {
                        void handleFile(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
                {field.value && (
                  <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => field.onChange("")}>
                    <X className="size-3" /> Remove
                  </Button>
                )}
              </div>
            </div>
            {description && !fieldState.invalid && <FieldDescription>{description}</FieldDescription>}
            <FieldError errors={[fieldState.error]} />
          </Field>
        );
      }}
    />
  );
}
