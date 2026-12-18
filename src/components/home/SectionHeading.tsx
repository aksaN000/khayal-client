import Link from "next/link";

export default function SectionHeading({ title, text, href, linkLabel }: { title: string; text?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-11 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 className="text-4xl leading-tight sm:text-5xl">{title}</h2>
        {text && <p className="mt-3 text-muted-foreground">{text}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
