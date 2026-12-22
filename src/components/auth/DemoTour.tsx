"use client";

import { Check, ChevronDown, Compass, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useSession } from "@/lib/auth-client";
import { DEMO_ACCOUNTS } from "@/lib/auth-errors";
import { useMyStudios } from "@/lib/studio";
import { cn } from "@/lib/utils";

type Step = { id: string; href: string; title: string; text: string };
// at: the page the card was opened on; it folds once you are somewhere else
type TourState = { open: boolean; hidden: boolean; done: string[]; at?: string };

const KEY = "khayal-tour";
// open on a computer, folded on a phone where it would cover the page
// starts folded to its pill ("Things to try, 0 of 5") on every screen, so it never opens over the page someone came to see
const start = (): TourState => ({ open: false, hidden: false, done: [] });
const HIDDEN_ON = [/^\/login/, /^\/register/, /^\/checkout/, /^\/receipt/];
const listeners = new Set<() => void>();
const cache = new Map<string, TourState>();

function read(email: string): TourState {
  if (!cache.has(email)) {
    try {
      cache.set(email, { ...start(), ...JSON.parse(localStorage.getItem(`${KEY}:${email}`) ?? "{}") });
    } catch {
      cache.set(email, start());
    }
  }
  return cache.get(email)!;
}

function write(email: string, change: Partial<TourState>) {
  const next = { ...read(email), ...change };
  cache.set(email, next);
  try {
    localStorage.setItem(`${KEY}:${email}`, JSON.stringify(next));
  } catch {
    // the tour still works for this visit
  }
  for (const listener of listeners) listener();
}

function useTour(email: string | null) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => (email ? read(email) : null),
    () => null,
  );
}

// What each shared demo account is good for, so a visitor sees the parts of Khayal that persona can reach.
function stepsFor(email: string, studioId: string | null): Step[] {
  const studio = studioId ? `/dashboard/studio/${studioId}` : "/dashboard/studios";
  if (email === DEMO_ACCOUNTS.user.email)
    return [
      { id: "feed", href: "/feed", title: "Read your feed", text: "Process, sketches and new works from the artists Nusrat follows." },
      { id: "messages", href: "/messages", title: "Open Nadia's offer", text: "Nadia painted a piece for Nusrat. It waits in their conversation, kept for her alone." },
      { id: "rubai", href: "/rubai", title: "Ask Rubai for a room", text: "Describe the light, the feeling and a budget, and get real works back." },
      { id: "shows", href: "/shows", title: "Walk through a show", text: "One work at a time, with the arrow keys or a swipe." },
      { id: "dashboard", href: "/dashboard/user", title: "See what she collected", text: "Purchases, saved works and reviews in one place." },
    ];
  if (email === DEMO_ACCOUNTS.artist.email)
    return [
      { id: "business", href: "/dashboard/seller/business", title: "Look at the business", text: "Sales, views and what needs attention for Nadia's own shop." },
      { id: "messages", href: "/messages", title: "Offer a finished piece", text: "In a conversation, the ... menu has Offer the finished piece." },
      { id: "studio", href: studio, title: "Work as Nodi's printmaker", text: "Her role covers works and messages; the studio's orders, shows and settings stay closed to her." },
      { id: "create", href: "/dashboard/seller/listings/create", title: "Draft a work with Rubai", text: "Add a photo and a few notes; Rubai suggests a title and description." },
      { id: "feed", href: "/feed", title: "Post to the feed", text: "Share a sketch or work in progress as herself." },
    ];
  // the studio's own pages need its id; until the studio is known only the Studios page is offered
  if (!studioId) return [{ id: "overview", href: studio, title: "Run Rong Atelier", text: "Open the studio from your Studios page." }];
  return [
    { id: "overview", href: studio, title: "Run Rong Atelier", text: "The studio's own dashboard, with its numbers and what needs attention." },
    { id: "team", href: `${studio}/team`, title: "Meet the team", text: "Roles the studio named itself, each with its own rights." },
    { id: "inbox", href: `${studio}/inbox`, title: "Answer the shared inbox", text: "Every reply is signed with the member's name." },
    { id: "sales", href: `${studio}/sales`, title: "Ship an order", text: "Mark a paid order shipped, then follow it to delivery." },
    { id: "shows", href: `${studio}/shows`, title: "Curate a show", text: "Gather works, write a statement and send it for review." },
  ];
}

const pathOf = (href: string) => href.split("?")[0];

// A small guide for visitors who sign in with one of the shared demo accounts.
export default function DemoTour() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const email = session?.user.email ?? null;
  const demo = Boolean(email && Object.values(DEMO_ACCOUNTS).some((account) => account.email === email));
  const state = useTour(demo ? email : null);
  const studios = useMyStudios(demo && email !== DEMO_ACCOUNTS.user.email);
  const steps = demo && email ? stepsFor(email, studios?.[0]?._id ?? null) : [];
  const reached = steps.find((step) => pathname === pathOf(step.href));

  // visiting a step's page ticks it off
  useEffect(() => {
    if (email && reached && state && !state.done.includes(reached.id)) write(email, { done: [...state.done, reached.id] });
  }, [email, reached, state]);

  // the open card greets you where you are; once you move to another page it folds, so the page is clear
  const isOpen = Boolean(state?.open && !state.hidden);
  const openedAt = state?.at;
  useEffect(() => {
    if (!email || !isOpen || HIDDEN_ON.some((pattern) => pattern.test(pathname))) return;
    if (!openedAt) write(email, { at: pathname });
    else if (openedAt !== pathname) write(email, { open: false, at: undefined });
  }, [email, isOpen, openedAt, pathname]);

  if (!demo || !email || !state || state.hidden || HIDDEN_ON.some((pattern) => pattern.test(pathname))) return null;
  const done = steps.filter((step) => state.done.includes(step.id)).length;
  const first = session!.user.name.split(" ")[0];
  // beside the dashboard's sidebar rather than over it
  // and out of the way of the message box on a phone
  const writing = pathname.startsWith("/messages") || pathname.endsWith("/inbox");
  const place = cn("float-away fixed bottom-[calc(max(1.25rem,env(safe-area-inset-bottom))+var(--tabbar,0px))] left-5 z-40 print:hidden", pathname.startsWith("/dashboard") && "md:left-[calc(15.5rem+1.25rem)]", writing && "max-md:hidden");

  if (!state.open)
    return (
      <div className={cn(place, "flex items-center rounded-full border bg-card shadow-lg shadow-foreground/10")}>
        <button type="button" onClick={() => write(email, { open: true, at: pathname })} aria-expanded={false} aria-label={`Things to try, ${done} of ${steps.length} done`} className="flex h-11 items-center gap-2 pl-3.5 pr-1.5 text-sm font-semibold sm:h-12 sm:pl-4 sm:pr-2">
          <Compass className="size-4 text-primary" aria-hidden /> <span className="hidden sm:inline">Things to try</span>
          <span className="text-xs font-normal text-muted-foreground">
            {done}
            <span className="hidden sm:inline"> of </span>
            <span className="sm:hidden">/</span>
            {steps.length}
          </span>
        </button>
        <button type="button" onClick={() => write(email, { hidden: true })} className="mr-1 flex size-8 sm:size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground" aria-label="Hide the tour">
          <X className="size-4" />
        </button>
      </div>
    );

  return (
    <section aria-label="Things to try with this demo account" className={cn(place, "w-[min(22rem,calc(100vw-2.5rem))] border bg-card shadow-2xl shadow-foreground/15")}>
      <div className="flex items-start gap-3 border-b px-4 py-3">
        <Compass className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Things to try as {first}</p>
          <p className="text-xs text-muted-foreground">A shared demo account. Everything goes back to how it was each night.</p>
        </div>
        <button type="button" onClick={() => write(email, { open: false })} aria-expanded className="-m-1.5 flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-soft hover:text-foreground" aria-label="Fold the tour away">
          <ChevronDown className="size-4" />
        </button>
      </div>
      <ol className="max-h-[50vh] overflow-y-auto py-1">
        {steps.map((step) => {
          const ticked = state.done.includes(step.id);
          return (
            <li key={step.id}>
              <Link href={step.href} onClick={() => write(email, { open: false })} className={cn("flex gap-3 px-4 py-2.5 transition-colors hover:bg-soft", pathname === pathOf(step.href) && "bg-soft")}>
                <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px]", ticked ? "border-success bg-success text-background" : "text-muted-foreground")} aria-hidden>
                  {ticked ? <Check className="size-3" /> : steps.indexOf(step) + 1}
                </span>
                <span className="min-w-0">
                  <span className={cn("block text-sm font-semibold", ticked && "text-muted-foreground")}>
                    {step.title}
                    {ticked && <span className="sr-only"> (visited)</span>}
                  </span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">{step.text}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground">
        <span>
          {done} of {steps.length} visited
        </span>
        <button type="button" onClick={() => write(email, { hidden: true })} className="py-1 hover:text-foreground">
          Hide the tour
        </button>
      </div>
    </section>
  );
}
