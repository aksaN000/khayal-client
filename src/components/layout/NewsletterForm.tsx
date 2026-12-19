"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  return (
    <form
      className="flex flex-col gap-2.5"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          toast.error("Please enter a valid email address");
          return;
        }
        try {
          await apiFetch("/newsletter", { method: "POST", body: JSON.stringify({ email }) });
          setEmail("");
          toast.success("Thank you. Letters from Khayal will reach you once a month.");
        } catch (error) {
          toast.error((error as Error).message);
        }
      }}
    >
      <label htmlFor="letters" className="text-sm font-semibold">
        Letters from Khayal
      </label>
      <span className="text-[13px] leading-relaxed text-muted-foreground">A quiet monthly letter of new works, shows and studio stories.</span>
      <span className="flex gap-2">
        <input
          id="letters"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="h-11 min-w-0 flex-1 rounded-full border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button type="submit" className="h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          Subscribe
        </button>
      </span>
    </form>
  );
}
