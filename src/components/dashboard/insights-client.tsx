"use client";

import { Info } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function InfoTip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className="-m-1.5 p-1.5 text-muted-foreground hover:text-foreground" aria-label={`How this is calculated: ${text}`}>
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-64 text-xs leading-relaxed">{text}</TooltipContent>
    </Tooltip>
  );
}

export function Sparkline({ series }: { series: { t: string; v: number }[] }) {
  return (
    <div className="h-10 min-w-10 max-w-28 flex-1" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 2, bottom: 2, left: 0, right: 0 }} accessibilityLayer={false}>
          <Area type="monotone" dataKey="v" stroke="var(--chart-1)" strokeWidth={1.6} fill="var(--chart-1)" fillOpacity={0.12} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const RANGES = ["7d", "30d", "90d", "12m"] as const;

export function RangeTabs() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const range = params.get("range") ?? "30d";
  return (
    <div className="flex rounded-full border bg-card p-1" role="tablist" aria-label="Time range">
      {RANGES.map((value) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={range === value}
          onClick={() => router.push(`${pathname}?range=${value}`, { scroll: false })}
          className={cn("rounded-full px-3.5 py-1.5 text-sm transition-colors", range === value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
        >
          {value === "12m" ? "12 months" : value.replace("d", " days")}
        </button>
      ))}
    </div>
  );
}
