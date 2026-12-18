import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <Link href="/" aria-label="Khayal home" className={cn("flex items-baseline gap-2.5", className)}>
      <span className={cn("font-display font-semibold tracking-wide", size === "lg" ? "text-4xl" : "text-[30px] leading-none")}>
        Khayal
      </span>
      <span lang="bn" className={cn("text-muted-foreground", size === "lg" ? "text-xl" : "text-base")}>
        খেয়াল
      </span>
    </Link>
  );
}
