"use client";

import { ArrowUp, ChevronUp, ImagePlus, Lightbulb, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { taka } from "@/lib/listing";
import { askRubai, askRubaiWithPhoto, clearRubai, type RubaiCard, type RubaiItem, retryRubai, setRubaiAttached, useRubai } from "@/lib/rubai";
import { setStoredFlag, useStoredFlag } from "@/lib/stored-flag";
import { cn } from "@/lib/utils";

export const STARTERS = [
  "Something calm and blue for a bedroom wall, about 4 feet wide, under ৳20,000.",
  "Which shows are on view right now?",
  "I paint for fun. Can I get the verified tick without selling?",
  "How do delivery and refunds work?",
];

// the ideas start folded; opening or folding them is remembered in this browser, like the feed's side panel
const IDEAS_KEY = "khayal-rubai-ideas";
const showIdeas = (shown: boolean) => setStoredFlag(IDEAS_KEY, shown, "shown", "hidden");

const SITE_PATH = "\\/(?:shows|artists|people|listings|feed|categories|credits|contact|about|rubai|messages|dashboard)(?:\\/[\\w-]+)*(?:#[\\w-]+)?";
const TOKEN = new RegExp(`\\[([^\\]]+)\\]\\((${SITE_PATH})\\)|(${SITE_PATH})`, "g");

function pathLabel(path: string) {
  const [, section, id] = path.split("/");
  if (!id || !/^[a-f\d]{24}$/i.test(id)) return path;
  return section === "listings" ? "view the work" : "profile";
}

function Linked({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) parts.push(<span key={`t${last}`}>{text.slice(last, index)}</span>);
    const href = match[2] ?? match[3];
    parts.push(
      <Link key={`l${index}`} href={href} className="font-medium text-primary underline underline-offset-4">
        {match[1] ?? pathLabel(href)}
      </Link>,
    );
    last = index + match[0].length;
  }
  if (last < text.length) parts.push(<span key={`t${last}`}>{text.slice(last)}</span>);
  return <>{parts}</>;
}

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((paragraph, p) => (
        <p key={p} className="whitespace-pre-line">
          {paragraph.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g).map((part, i) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={i}>{part.slice(2, -2)}</strong>
            ) : part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
              <em key={i}>{part.slice(1, -1)}</em>
            ) : (
              <Linked key={i} text={part.replace(/^\s*[*-]\s+/gm, "• ")} />
            ),
          )}
        </p>
      ))}
    </>
  );
}

function Card({ card, compact }: { card: RubaiCard; compact: boolean }) {
  return (
    <Link href={`/listings/${card.id}`} className="group flex flex-col gap-2.5">
      <span className="relative block aspect-square bg-mat">
        {card.image && <Image src={card.image} alt={card.title} fill sizes={compact ? "160px" : "240px"} className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]" />}
        {!card.available && <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[11px]">Sold</span>}
      </span>
      <span className="text-[13px] leading-snug text-muted-foreground">
        <span className="block font-display text-[17px] italic text-foreground group-hover:text-primary">{card.title}</span>
        {card.artist} · {card.type}, {card.size}
        <br />
        <b className="text-foreground">{taka(card.price)}</b>
        {card.why ? ` · ${card.why}` : ""}
      </span>
    </Link>
  );
}

export default function RubaiChat({ contextId, variant = "page", attachment = null }: { contextId?: string | null; variant?: "page" | "panel"; attachment?: { item: RubaiItem; attached: boolean } | null }) {
  const { messages, pending } = useRubai();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const compact = variant === "panel";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, pending]);

  const send = (text: string) => {
    if (!text.trim() || pending) return;
    setDraft("");
    askRubai(text, contextId);
  };

  const last = messages.at(-1);
  const asked = messages.findLast((message) => message.role === "user");
  const waiting = asked?.photo ? "Rubai is looking at your photo..." : asked?.about || contextId ? "Rubai is looking at this work..." : "Rubai is thinking...";
  const photoRef = useRef<HTMLInputElement>(null);
  const ideasHidden = !useStoredFlag(IDEAS_KEY, "shown");
  const pickPhoto = () => photoRef.current?.click();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <div className={cn("flex flex-col gap-5", compact && "min-h-0 flex-1 overflow-y-auto pr-1")} aria-live="polite">
        {messages.length === 0 &&
          (ideasHidden ? (
            <button
              type="button"
              onClick={() => showIdeas(true)}
              className="flex w-fit items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Lightbulb className="size-4" aria-hidden /> Show ideas to start
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Try one of these, or write your own:</p>
                <button
                  type="button"
                  onClick={() => showIdeas(false)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-soft hover:text-foreground"
                >
                  <ChevronUp className="size-3.5" aria-hidden /> Hide ideas
                </button>
              </div>
              <div className={cn("grid gap-2", !compact && "sm:grid-cols-2")}>
                {STARTERS.map((starter) => (
                  <button key={starter} type="button" onClick={() => send(starter)} className="rounded-2xl border bg-card px-4 py-2.5 text-left text-sm leading-snug transition-colors hover:border-primary/50">
                    {starter}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={pickPhoto}
                  className={cn("flex items-center gap-3 rounded-2xl border border-dashed bg-card px-4 py-2.5 text-left text-sm leading-snug transition-colors hover:border-primary/50", !compact && "sm:col-span-2")}
                >
                  <ImagePlus className="size-5 shrink-0 text-primary" aria-hidden />
                  <span>
                    Show Rubai a photo, of your room, a sunset or a fabric, and see works that feel like it.
                    <span className="block text-xs text-muted-foreground">The photo is only used for this search and is not saved.</span>
                  </span>
                </button>
              </div>
            </div>
          ))}

        {messages.length === 0 && !contextId && !attachment && (
          <p className="flex items-start gap-2 border-l-2 border-primary/40 pl-3 text-sm text-muted-foreground">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            Open Rubai on any work&apos;s page and it can see that work, so you can simply ask &ldquo;will this suit my room?&rdquo;
          </p>
        )}

        {messages.map((message, index) =>
          message.role === "user" ? (
            <div key={index} className="flex max-w-[85%] flex-col items-end gap-2 self-end">
              {message.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={message.photo} alt="Your photo" className="max-h-44 rounded-[18px] border object-cover" />
              )}
              {message.about && (
                <Link href={`/listings/${message.about.id}`} className="flex max-w-full items-center gap-3 border bg-card p-2 pr-4 transition-colors hover:border-primary/50">
                  {message.about.image && (
                    <span className="relative size-12 shrink-0 overflow-hidden bg-muted">
                      <Image src={message.about.image} alt="" fill sizes="48px" className="object-cover" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{message.about.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{message.about.byline}</span>
                  </span>
                </Link>
              )}
              <p className="whitespace-pre-line rounded-[20px] bg-primary px-5 py-3.5 text-[15px] leading-relaxed text-primary-foreground">{message.text}</p>
            </div>
          ) : (
            <div key={index} className={cn("flex flex-col gap-4 border bg-card", compact ? "p-4" : "p-6", message.error && "border-destructive/40")}>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" aria-hidden /> Rubai
              </div>
              <div className={cn("flex flex-col gap-3 text-[15px] leading-relaxed", message.error && "text-destructive")}>
                <Rich text={message.text} />
              </div>
              {message.error && index === messages.length - 1 && (
                <button type="button" onClick={() => retryRubai(contextId)} className="flex w-fit items-center gap-1.5 rounded-full border px-4 py-2 text-sm hover:bg-soft">
                  <RotateCcw className="size-3.5" aria-hidden /> Try again
                </button>
              )}
              {message.cards && message.cards.length > 0 && (
                <div className={cn("grid gap-4", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3")}>
                  {message.cards.map((card) => (
                    <Card key={card.id} card={card} compact={compact} />
                  ))}
                </div>
              )}
              {message.cards && message.cards.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {/[\u0980-\u09FF]/.test(message.text)
                    ? "দাম আর কাজটি এখনও পাওয়া যাচ্ছে কি না, দুটোই খেয়াল থেকে সরাসরি, এইমাত্র মিলিয়ে দেখা।"
                    : "Prices and availability come straight from Khayal and were checked just now."}
                </p>
              )}
              {message === last && message.next && message.next.length > 0 && !pending && (
                <div className="flex flex-wrap gap-2">
                  {message.next.slice(0, compact ? 2 : 3).map((chip) => (
                    <button key={chip} type="button" onClick={() => send(chip)} className="rounded-full border bg-background px-4 py-2 text-left text-sm hover:border-primary/50">
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ),
        )}

        {pending && (
          <div className="flex items-center gap-3 border bg-card p-5 text-sm text-muted-foreground">
            <span className="flex gap-1" aria-hidden>
              {[0, 1, 2].map((dot) => (
                <span key={dot} className="size-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${dot * 0.15}s` }} />
              ))}
            </span>
            {waiting}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {attachment &&
        (attachment.attached ? (
          <div className="flex items-center gap-3 self-start border bg-card p-1.5 text-sm">
            {attachment.item.image && (
              <span className="relative size-9 shrink-0 overflow-hidden bg-muted">
                <Image src={attachment.item.image} alt="" fill sizes="36px" className="object-cover" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">Asking about</span>
              <span className="block max-w-52 truncate font-medium">{attachment.item.title}</span>
            </span>
            <button type="button" onClick={() => setRubaiAttached(false)} aria-label="Ask without this work" title="Ask about something else" className="ml-auto flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-soft hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setRubaiAttached(true)} className="flex items-center gap-1.5 self-start rounded-full border border-dashed px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
            <Plus className="size-3.5" aria-hidden /> Ask about the work you&apos;re viewing
          </button>
        ))}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
        className="flex flex-col gap-2"
      >
        <div className="flex items-end gap-2">
          <input
            ref={photoRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) askRubaiWithPhoto(file);
            }}
          />
          <button
            type="button"
            onClick={pickPhoto}
            disabled={pending}
            aria-label="Find works like a photo"
            title="Find works like a photo (not saved)"
            className={cn("flex shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground hover:text-foreground disabled:opacity-40", compact ? "size-12" : "size-12 sm:size-14")}
          >
            <ImagePlus className="size-5" />
          </button>
          <label className="flex-1">
            <span className="sr-only">Ask Rubai</span>
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value.slice(0, 600))}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(draft);
                }
              }}
              rows={1}
              placeholder={messages.length ? "Ask a follow-up" : "A room, a mood, a budget"}
              className={cn("field-sizing-content block max-h-40 w-full resize-none rounded-[28px] border bg-card px-5 text-[15px] leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring", compact ? "min-h-12 py-3" : "min-h-12 py-3 sm:min-h-14 sm:py-4")}
            />
          </label>
          <button
            type="submit"
            disabled={!draft.trim() || pending}
            aria-label="Ask Rubai"
            className={cn("flex shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40", compact ? "size-12" : "size-12 sm:size-14")}
          >
            <ArrowUp className="size-5" />
          </button>
        </div>
        <div className="flex items-start justify-between gap-3 px-5 text-xs leading-relaxed text-muted-foreground">
          <span>Rubai only suggests real works on Khayal, at their real prices. It can be wrong about other things.</span>
          {messages.length > 0 && (
            <button type="button" onClick={clearRubai} className="shrink-0 hover:text-foreground">
              New conversation
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
