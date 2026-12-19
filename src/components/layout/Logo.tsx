import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  const large = size === "lg";
  const line = cn("h-px bg-primary/70 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", large ? "w-5 group-hover:w-9" : "w-3.5 group-hover:w-6");
  return (
    <Link href="/" aria-label="Khayal home" className={cn("group inline-flex w-fit flex-col items-center", className)}>
      <span className={cn("font-[family-name:var(--font-cormorant)] font-semibold italic tracking-[0.01em]", large ? "text-[40px] leading-[0.95]" : "text-[30px] leading-[0.95]")}>Khayal</span>
      <span aria-hidden className={cn("flex items-center text-primary", large ? "mt-1 gap-2" : "mt-0.5 gap-1.5")}>
        <span className={line} />
        <span lang="bn" className={cn("font-signature leading-none", large ? "text-[17px]" : "text-[13px]")}>
          খেয়াল
        </span>
        <span className={line} />
      </span>
    </Link>
  );
}
