import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  const large = size === "lg";
  return (
    <Link href="/" aria-label="Khayal home" className={cn("group relative inline-block w-fit", large ? "pb-4" : "pb-3", className)}>
      <span className={cn("font-wordmark block uppercase leading-none tracking-[0.16em]", large ? "text-[34px]" : "text-[26px]")}>Khayal</span>
      <span
        lang="bn"
        aria-hidden
        className={cn(
          "absolute right-[0.24em] inline-block font-light leading-none text-primary transition-transform duration-500 [font-family:var(--font-noto-bengali)] group-hover:-translate-y-px",
          large ? "top-[2.35rem] text-[16px]" : "top-[1.85rem] text-[13px]",
        )}
      >
        খেয়াল
      </span>
    </Link>
  );
}
