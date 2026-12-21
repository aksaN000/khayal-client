"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { type Control, Controller, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "url" | "number" | "date" | "time";
  description?: string;
  multiline?: boolean;
  autoComplete?: string;
  min?: string | number;
  step?: string | number;
  required?: boolean;
};

export default function TextField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
  description,
  multiline,
  autoComplete,
  min,
  step,
  required,
}: Props<T>) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  // the error, or else the hint, is read with the field, so a screen reader hears what to fix
  const describedBy = (invalid: boolean) => (invalid ? `${name}-error` : description ? `${name}-hint` : undefined);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          {multiline ? (
            <Textarea {...field} id={name} rows={5} placeholder={placeholder} aria-invalid={fieldState.invalid} aria-required={required || undefined} aria-describedby={describedBy(fieldState.invalid)} className="rounded-xl px-3.5 py-2.5" />
          ) : (
            <div className="relative">
              <Input
                {...field}
                value={field.value ?? ""}
                onChange={(e) =>
                  field.onChange(type === "number" ? (e.target.value === "" ? null : e.target.valueAsNumber) : e.target.value)
                }
                id={name}
                type={isPassword && visible ? "text" : type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                min={min}
                step={step}
                aria-invalid={fieldState.invalid}
                aria-required={required || undefined}
                aria-describedby={describedBy(fieldState.invalid)}
                className={isPassword ? "h-10 rounded-xl px-3.5 pr-10" : "h-10 rounded-xl px-3.5"}
              />
              {isPassword && (
                <button
                  type="button"
                  onClick={() => setVisible((v) => !v)}
                  aria-label={visible ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
                >
                  {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              )}
            </div>
          )}
          {description && !fieldState.invalid && <FieldDescription id={`${name}-hint`}>{description}</FieldDescription>}
          <FieldError id={`${name}-error`} errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
