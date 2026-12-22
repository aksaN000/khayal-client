import type { Metadata } from "next";
import Link from "next/link";
import ShowCard, { PastShow, UpcomingShow } from "@/components/show/ShowCard";
import { apiFetch } from "@/lib/api";
import type { ShowFormat, ShowSummary } from "@/lib/show";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shows",
  description: "Shows on Khayal: curated rooms of works, online and in person, from studios and verified artists.",
};

type ShowLists = { onView: ShowSummary[]; upcoming: ShowSummary[]; past: ShowSummary[] };

const FORMATS: { value: ShowFormat | null; label: string }[] = [
  { value: null, label: "All shows" },
  { value: "online", label: "Online" },
  { value: "in-person", label: "In person" },
];

function Section({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        <p className="text-sm text-muted-foreground">{text}</p>
      </div>
      {children}
    </section>
  );
}

export default async function ShowsPage({ searchParams }: { searchParams: Promise<{ format?: string }> }) {
  const { format: raw } = await searchParams;
  const format = FORMATS.find((item) => item.value === raw)?.value ?? null;
  const data = await apiFetch<ShowLists>("/shows").catch(() => ({ onView: [], upcoming: [], past: [] }) as ShowLists);
  const keep = (list: ShowSummary[]) => (format ? list.filter((show) => show.format === format) : list);
  const [featured, ...others] = keep(data.onView);
  const upcoming = keep(data.upcoming);
  const past = keep(data.past);
  const empty = !featured && upcoming.length === 0 && past.length === 0;

  return (
    <div className="mx-auto flex page-width flex-col gap-14 px-5 pb-24 pt-8 sm:px-8 sm:pt-14">
      <header className="flex flex-col gap-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="eyebrow text-xs font-semibold text-muted-foreground">Online and in person</p>
          <h1 className="text-5xl leading-tight sm:text-6xl">Shows</h1>
          <p className="text-[17px] text-muted-foreground">
            Rooms of works chosen by studios, artists and the Khayal team, each with a short story. Some hang on the walls of a studio you can visit; every one can be walked through here.
          </p>
        </div>
        <nav aria-label="Show format" className="flex flex-wrap gap-2">
          {FORMATS.map((item) => (
            <Link
              key={item.label}
              href={item.value ? `/shows?format=${item.value}` : "/shows"}
              aria-current={item.value === format ? "page" : undefined}
              className={cn("flex h-9 shrink-0 items-center rounded-full border px-4 text-sm transition-colors", item.value === format ? "border-foreground bg-foreground text-background" : "hover:bg-soft")}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {empty && <p className="bg-mat p-12 text-center text-muted-foreground">{format ? "No shows of this kind right now." : "No shows yet. The first one is being hung."}</p>}

      {featured && (
        <Section title="On view now" text="Open to walk through today. Every work can be collected while the show is on.">
          <ShowCard show={featured} featured />
          {others.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
              {others.map((show) => (
                <ShowCard key={show._id} show={show} />
              ))}
            </div>
          )}
        </Section>
      )}

      {upcoming.length > 0 && (
        <Section title="Coming soon" text="Being hung now. Open one for a first look, and ask to be reminded on opening day.">
          <div className="grid gap-4 lg:grid-cols-2 lg:[&>*:last-child:nth-child(odd)]:col-span-2">
            {upcoming.map((show) => (
              <UpcomingShow key={show._id} show={show} />
            ))}
          </div>
        </Section>
      )}

      {past.length > 0 && (
        <Section title="The archive" text="Shows that have closed, kept as they were hung. Most works are still with their studios.">
          <div className="border-t">
            {past.map((show) => (
              <PastShow key={show._id} show={show} />
            ))}
          </div>
        </Section>
      )}

      <p className="border-t pt-8 text-sm text-muted-foreground">
        Studios and verified artists can propose a show from their dashboard. The Khayal team reads every proposal.{" "}
        <Link href="/dashboard/shows" className="font-semibold text-primary underline-offset-4 hover:underline">
          Curate a show
        </Link>
      </p>
    </div>
  );
}
