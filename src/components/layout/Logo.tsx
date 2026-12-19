import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  const large = size === "lg";
  return (
    <Link href="/" aria-label="Khayal home" className={cn("group relative inline-flex items-end pr-1", className)}>
      <span className={cn("font-display font-semibold tracking-wide", large ? "text-4xl" : "text-[30px] leading-none")}>Khayal</span>
      <span
        lang="bn"
        aria-hidden
        className={cn(
          "font-signature ml-1.5 inline-block origin-bottom-left -rotate-[9deg] leading-none text-primary/85 transition-transform duration-500 group-hover:-rotate-[5deg]",
          large ? "translate-y-3 text-[24px]" : "translate-y-[11px] text-[19px]",
        )}
      >
        খেয়াল
      </span>
    </Link>
  );
}
