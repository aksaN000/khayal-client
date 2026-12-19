import { CalendarPlus, Clock, Coffee, MapPin } from "lucide-react";
import { googleCalendarUrl, icsHref, longDate, type Show, timeOf } from "@/lib/show";

// Where and when to see an in-person show, with the opening reception and calendar links.
export default function VisitCard({ show }: { show: Show }) {
  if (show.format !== "in-person" || !show.venue) return null;
  const venue = show.venue;
  const open = show.state !== "past";
  return (
    <aside aria-label="Visit" className="flex flex-col gap-4 border bg-card p-6">
      <p className="eyebrow text-xs font-semibold text-muted-foreground">{open ? "Visit in person" : "Where it was hung"}</p>
      <div className="flex gap-3">
        <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <div>
          <p className="font-semibold">{venue.name}</p>
          <p className="text-sm text-muted-foreground">
            {venue.address}, {venue.city}
          </p>
          {venue.mapUrl && open && (
            <a href={venue.mapUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              Open the map
            </a>
          )}
        </div>
      </div>
      <div className="flex gap-3">
        <Clock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <p className="text-sm">
          {longDate(show.opensAt)}
          {show.closesAt ? ` to ${longDate(show.closesAt)}` : ""}
        </p>
      </div>
      {show.receptionAt && (
        <div className="flex gap-3">
          <Coffee className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <p className="text-sm">
            <span className="font-semibold">Opening reception</span>, {longDate(show.receptionAt)} at {timeOf(show.receptionAt)}
            {show.receptionNote ? <span className="block text-muted-foreground">{show.receptionNote}</span> : null}
          </p>
        </div>
      )}
      {open && (
        <div className="flex flex-wrap gap-2 border-t pt-4">
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarPlus className="size-4" aria-hidden /> Add to calendar:
          </span>
          <a href={googleCalendarUrl(show)} target="_blank" rel="noreferrer" className="rounded-full border px-3 py-1 text-sm hover:bg-soft">
            Google
          </a>
          <a href={icsHref(show)} download={`${show.slug}.ics`} className="rounded-full border px-3 py-1 text-sm hover:bg-soft">
            Apple and others
          </a>
        </div>
      )}
    </aside>
  );
}
