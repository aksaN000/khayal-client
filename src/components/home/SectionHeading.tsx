import Link from "next/link";

// Every section link reads "See all" on screen; linkLabel says where it goes, for screen readers and as the hover title.
export default function SectionHeading({ title, text, href, linkLabel }: { title: string; text?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-11">
      <div className="max-w-2xl">
        <h2 className="text-4xl leading-tight sm:text-5xl">{title}</h2>
        {text && <p className="mt-3 text-muted-foreground">{text}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} title={linkLabel} className="touch-hit text-sm font-semibold text-primary underline-offset-4 hover:underline">
          See all<span className="sr-only">: {linkLabel}</span>
        </Link>
      )}
    </div>
  );
}
