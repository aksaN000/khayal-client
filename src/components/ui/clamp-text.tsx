"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Long text that folds to four lines on a phone, with "Read more" only when it actually runs longer.
// Wider screens always show it whole.
export default function ClampText({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setLong(el.scrollHeight > el.clientHeight + 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <p ref={ref} className={cn(className, !open && "max-sm:line-clamp-4")}>
        {children}
      </p>
      {(long || open) && (
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="mt-1 text-sm font-semibold text-primary underline-offset-4 hover:underline sm:hidden">
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </>
  );
}
