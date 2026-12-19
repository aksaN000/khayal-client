"use client";

import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { type LightKey, lightOf } from "./light";

// Each step rests on part of the picture (x and y in percent of the image) and asks one quiet question about it.
const STEPS = [
  { x: 50, y: 50, scale: 1, text: "Take a slow breath. Let the whole work settle before you look for anything in it." },
  { x: 50, y: 50, scale: 1.08, text: "Where did your eye land first? Stay there a little longer than feels natural." },
  { x: 28, y: 28, scale: 1.8, text: "Now the upper corner. Edges and corners are the places we usually skip." },
  { x: 52, y: 55, scale: 1.45, text: "Find the quietest part of the picture, where little seems to happen." },
  { x: 72, y: 70, scale: 1.8, text: "Follow the light. Where does it seem to come from, and what does it touch?" },
  { x: 30, y: 68, scale: 1.6, text: "Pick one colour and notice how often it comes back, and where." },
  { x: 70, y: 30, scale: 1.75, text: "Look for the marks of making: a brushstroke, a pressed line, a stitch, a cut in the block." },
  { x: 50, y: 50, scale: 1, text: "Step back to the whole. What do you see now that you did not see at first?" },
];

const STEP_MS = 16000;

type Phase = "ready" | "looking" | "done";

export default function SlowLook({ src, alt, light }: { src: string; alt: string; light: LightKey }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const filter = lightOf(light);

  useEffect(() => {
    if (phase !== "looking" || paused) return;
    const timer = setTimeout(() => {
      if (step + 1 < STEPS.length) setStep(step + 1);
      else setPhase("done");
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [phase, paused, step]);

  useEffect(() => {
    if (phase !== "looking") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === " ") {
        event.preventDefault();
        setPaused((current) => !current);
      } else if (event.key === "ArrowRight") {
        setStep((current) => Math.min(STEPS.length - 1, current + 1));
      } else if (event.key === "ArrowLeft") {
        setStep((current) => Math.max(0, current - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const begin = () => {
    setStep(0);
    setPaused(false);
    setPhase("looking");
  };

  const current = STEPS[phase === "looking" ? step : 0];
  const moving = phase === "looking" && !reduce;
  const transform = moving ? `scale(${current.scale}) translate(${50 - current.x}%, ${50 - current.y}%)` : "none";

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden">
      <div className="relative flex size-full items-center justify-center p-6 sm:p-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className={cn("max-h-full max-w-full shadow-[0_30px_60px_rgb(0_0_0/0.3)] transition-[transform,opacity] ease-in-out", phase === "done" && "opacity-90")}
          style={{ filter: filter.filter, transform, transitionDuration: moving ? `${STEP_MS - 2000}ms` : "1200ms" }}
        />
        <span className="pointer-events-none absolute inset-0" style={{ background: filter.overlay, mixBlendMode: "multiply" }} />
      </div>

      {phase === "ready" && (
        <div className="absolute inset-x-4 bottom-6 mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl bg-background/95 p-6 text-center shadow-lg sm:bottom-10">
          <p className="font-display text-2xl leading-snug">A slow look</p>
          <p className="text-sm text-muted-foreground">About two minutes with this one work. Eight short questions, one every few breaths, while the view moves gently across the picture. Nothing to answer out loud.</p>
          <button type="button" onClick={begin} className="mt-1 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            Begin
          </button>
        </div>
      )}

      {phase === "looking" && (
        <div className="absolute inset-x-4 bottom-6 mx-auto flex max-w-xl flex-col gap-4 rounded-2xl bg-background/95 p-5 shadow-lg sm:bottom-10">
          <p key={step} className="animate-in fade-in text-center font-display text-xl leading-snug duration-1000 sm:text-2xl" aria-live="polite">
            {current.text}
          </p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} aria-label="Previous question" className="flex size-9 items-center justify-center rounded-full hover:bg-soft disabled:opacity-40">
              <ChevronLeft className="size-4.5" />
            </button>
            <div className="flex flex-1 gap-1.5" aria-label={`Question ${step + 1} of ${STEPS.length}`}>
              {STEPS.map((_, index) => (
                <span key={index} className="relative h-1 flex-1 overflow-hidden rounded-full bg-foreground/12">
                  {index < step && <span className="absolute inset-0 bg-foreground/60" />}
                  {index === step && (
                    <span
                      key={`${step}-${phase}`}
                      className="slow-look-fill absolute inset-0 origin-left bg-foreground/60"
                      style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                    />
                  )}
                </span>
              ))}
            </div>
            <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Carry on" : "Pause"} className="flex size-9 items-center justify-center rounded-full hover:bg-soft">
              {paused ? <Play className="size-4.5" /> : <Pause className="size-4.5" />}
            </button>
            <button type="button" onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))} disabled={step === STEPS.length - 1} aria-label="Next question" className="flex size-9 items-center justify-center rounded-full hover:bg-soft disabled:opacity-40">
              <ChevronRight className="size-4.5" />
            </button>
          </div>
        </div>
      )}

      {phase === "done" && (
        <div className="absolute inset-x-4 bottom-6 mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl bg-background/95 p-6 text-center shadow-lg sm:bottom-10">
          <p className="font-display text-2xl leading-snug">Thank you for looking</p>
          <p className="text-sm text-muted-foreground">That was a slow look. Whatever stayed with you is yours to keep.</p>
          <button type="button" onClick={begin} className="mt-1 flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold hover:bg-soft">
            <RotateCcw className="size-4" aria-hidden /> Look again
          </button>
        </div>
      )}
    </div>
  );
}
