import { cn } from "@/lib/utils";

export type Rule = "everyone" | "following" | "nobody";

const RULES: [Rule, string][] = [
  ["everyone", "Everyone"],
  ["following", "People I follow"],
  ["nobody", "No one"],
];

// A labelled choice of a few options; by default, who can do something.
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
        className="flex flex-wrap gap-2"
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
              "rounded-full border px-4 py-1.5 text-sm",
              value === rule
                ? "border-foreground bg-foreground text-background"
                : "hover:border-foreground/40",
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

