"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import TextField from "@/components/forms/TextField";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { apiFetch } from "@/lib/api";

const TOPICS = ["A work or a print", "An order or delivery", "Becoming an artist on Khayal", "Something else"] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.email("Enter a valid email address"),
  topic: z.enum(TOPICS),
  message: z.string().trim().min(10, "Write at least 10 characters").max(2000, "Keep the message under 2000 characters"),
});

type Values = z.infer<typeof schema>;

export default function ContactForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", topic: TOPICS[0], message: "" } });

  const onSubmit = async (values: Values) => {
    try {
      await apiFetch("/contact", { method: "POST", body: JSON.stringify(values) });
      toast.success("Thank you. Your message has reached the Khayal team.");
      form.reset();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))} noValidate className="self-start bg-card p-5 sm:p-9">
      <FieldGroup>
        <p className="text-sm text-muted-foreground">All four fields are needed. We reply to your email, usually within a day.</p>
        <TextField control={form.control} name="name" label="Your name" placeholder="Nusrat Jahan" autoComplete="name" required />
        <TextField control={form.control} name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" required />
        <Controller
          control={form.control}
          name="topic"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="topic">Topic</FieldLabel>
              <select id="topic" {...field} aria-required className="h-11 rounded-full border border-foreground/35 bg-background px-4 text-base outline-none md:text-sm focus-visible:ring-2 focus-visible:ring-ring">
                {TOPICS.map((topic) => (
                  <option key={topic}>{topic}</option>
                ))}
              </select>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <TextField control={form.control} name="message" label="Message" multiline placeholder="How can we help?" required />
        <Button type="submit" className="h-12 rounded-full text-base" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Sending..." : "Send message"}
        </Button>
      </FieldGroup>
    </form>
  );
}
