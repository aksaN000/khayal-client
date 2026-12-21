import { cn } from "@/lib/utils";

export type Rule = "everyone" | "following" | "nobody";

const RULES: [Rule, string][] = [
  ["everyone", "Everyone"],
  ["following", "People I follow"],
  ["nobody", "No one"],
];

// A labelled choice of a few options; by default, who can do something.
// One segmented pill that keeps its options on a single line, so no option ends up alone on a second row.
export default function Audience<T extends string = Rule>({
  label,
  value,
  onChange,
  note,
  options = RULES as [T, string][],
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  note: string;
  options?: [T, string][];
}) {
  return (
    <div className="flex flex-col gap-3 border-t pt-5">
      <p className="font-semibold">{label}</p>
      <div
        className="flex w-fit max-w-full rounded-full border bg-background p-1"
        role="radiogroup"
        aria-label={label}
      >
        {options.map(([rule, text]) => (
          <button
            key={rule}
            type="button"
            role="radio"
            aria-checked={value === rule}
            onClick={() => onChange(rule)}
            className={cn(
              "min-h-9 whitespace-nowrap rounded-full px-3 text-[13px] sm:px-4 sm:text-sm",
              value === rule
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {text}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

