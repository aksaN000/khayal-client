import type { Metadata } from "next";
import ShowCard from "@/components/show/ShowCard";
import { apiFetch } from "@/lib/api";
import type { ShowSummary } from "@/lib/show";

export const metadata: Metadata = {
  title: "Shows",
  description: "Online shows on Khayal: curated rooms of works you can walk through, one at a time.",
};

type ShowLists = { onView: ShowSummary[]; upcoming: ShowSummary[]; past: ShowSummary[] };

export default async function ShowsPage() {
  const data = await apiFetch<ShowLists>("/shows").catch(() => ({ onView: [], upcoming: [], past: [] }) as ShowLists);
  const [featured, ...others] = data.onView;
  const empty = !featured && data.upcoming.length === 0 && data.past.length === 0;
  const sections: [string, ShowSummary[]][] = [
    ["Coming soon", data.upcoming],
    ["Past shows", data.past],
  ];

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-14 px-5 pb-24 pt-12 sm:px-8">
      <header className="flex max-w-2xl flex-col gap-3">
        <p className="eyebrow text-xs font-semibold text-muted-foreground">Online shows</p>
        <h1 className="text-5xl leading-tight sm:text-6xl">Shows</h1>
        <p className="text-[17px] text-muted-foreground">Curated rooms of works, each with a short story. Walk through one work at a time, or take your time with the whole room.</p>
      </header>

      {empty && <p className="bg-mat p-12 text-center text-muted-foreground">No shows yet. The first one is being hung.</p>}

      {featured && (
        <section aria-label="On view now" className="flex flex-col gap-5">
          <h2 className="font-sans text-lg font-semibold">On view now</h2>
          <ShowCard show={featured} featured />
          {others.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((show) => (
                <ShowCard key={show._id} show={show} />
              ))}
            </div>
          )}
        </section>
      )}

      {sections.map(([title, list]) =>
        list.length ? (
          <section key={title} aria-label={title} className="flex flex-col gap-5">
            <h2 className="font-sans text-lg font-semibold">{title}</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((show) => (
                <ShowCard key={show._id} show={show} />
              ))}
            </div>
          </section>
        ) : null,
      )}
    </div>
  );
}
