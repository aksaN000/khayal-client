import type { Metadata } from "next";
import RubaiChat from "@/components/rubai/RubaiChat";

export const metadata: Metadata = {
  title: "Ask Rubai",
  description: "Rubai, Khayal's art guide, suggests real works from four lines: the room, the light, the feeling and the budget.",
};

export default function RubaiPage() {
  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-10 px-5 pb-24 pt-12 sm:px-8">
      <header className="text-center">
        <p className="eyebrow text-xs font-semibold text-muted-foreground">
          Rubai · <span lang="bn">রুবাই</span> · your art in four lines
        </p>
        <h1 className="mt-3 text-5xl leading-tight sm:text-6xl">What are you looking for?</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Tell Rubai four lines, like a little poem: the room, the light, the feeling and the budget. Rubai only suggests real works on Khayal, at their real prices.
        </p>
        <blockquote className="mx-auto mt-8 max-w-2xl">
          <p className="font-display text-2xl font-light italic leading-relaxed">
            Last night I walked into a potter&rsquo;s workshop
            <br />
            and saw two thousand pots, some speaking, some silent.
            <br />
            Suddenly one pot cried out:
            <br />
            Where is the potter, the buyer, the seller?
          </p>
          <footer className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">Omar Khayyam, ruba&rsquo;i 117 (Foroughi and Ghani) · translated from the Persian</footer>
        </blockquote>
      </header>
      <RubaiChat variant="page" />
    </div>
  );
}
