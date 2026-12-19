import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  const large = size === "lg";
  return (
    <Link href="/" aria-label="Khayal home" className={cn("group relative inline-block w-fit", large ? "pb-4" : "pb-3", className)}>
      <span className={cn("block font-display font-semibold tracking-wide", large ? "text-4xl leading-none" : "text-[30px] leading-none")}>Khayal</span>
      <span
        lang="bn"
        aria-hidden
        className={cn(
          "font-signature absolute right-[-0.35em] inline-block origin-top-right -rotate-[7deg] leading-none text-primary/85 transition-transform duration-500 group-hover:-rotate-[3deg]",
          large ? "top-[2.05rem] text-[17px]" : "top-[1.7rem] text-[13px]",
        )}
      >
        খেয়াল
      </span>
    </Link>
  );
}
