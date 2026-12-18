"use client";

import { useState } from "react";
import { toast } from "sonner";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  return (
    <form
      className="flex flex-col gap-2.5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          toast.error("Please enter a valid email address");
          return;
        }
        setEmail("");
        toast.success("Thank you. Letters from Khayal will reach you once a month.");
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
