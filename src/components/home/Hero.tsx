import { Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { bylineOf, type Listing, taka } from "@/lib/listing";

export default function Hero({ work, label = "Work of the week" }: { work: Listing | null; label?: string }) {
  const image = work?.images[0];
  return (
    <section className="grid items-center gap-10 pb-14 pt-8 sm:gap-14 sm:pb-24 sm:pt-14 lg:grid-cols-2 lg:gap-20 lg:pb-28 lg:pt-16">
      <Reveal eager className="flex flex-col gap-7">
        <p className="eyebrow text-muted-foreground">A quiet home for Bangladeshi art</p>
        <h1 className="text-[3.2rem] font-normal leading-[1.08] tracking-[0.01em] sm:text-[4.1rem] 3xl:text-[5rem]">
          Where imagination
          <br />
          <em className="font-light">finds a home.</em>
        </h1>
        <p lang="bn" className="-mt-2 text-xl font-light tracking-wide text-muted-foreground">
          শিল্পের আবেশ, সৃষ্টির নিবাস।
        </p>
        <p className="max-w-md text-lg leading-relaxed text-muted-foreground 3xl:max-w-lg 3xl:text-xl">
          Meet artists, follow their work as it grows, share your own, and bring home a piece when one speaks to you. Every artist who sells is verified
          and every work is reviewed with care.
        </p>
        <div className="flex flex-wrap gap-3.5">
          <Link href="/listings" className="flex h-12 items-center justify-center rounded-full bg-primary px-7 font-semibold max-sm:w-full text-primary-foreground transition-opacity hover:opacity-90">
            Explore the collection
          </Link>
          <Link href="/rubai" className="flex h-12 items-center gap-2 rounded-full border px-6 font-semibold transition-colors hover:bg-soft">
            <Sparkles className="size-4" aria-hidden /> Ask Rubai
          </Link>
          <Link href="/register?type=seller" className="flex h-13 items-center px-2 font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            I am an artist
          </Link>
        </div>
      </Reveal>

      {work && image ? (
        <Reveal eager delay={0.15}>
          <Link href={`/listings/${work._id}`} className="group flex flex-col gap-5">
            <div className="art-mat relative aspect-[4/5] p-6 sm:p-14 lg:max-h-[min(80svh,52rem)] lg:w-full">
              <span className="relative block size-full">
                <Image src={image.url} alt={image.alt ?? work.title} fill priority sizes="(min-width: 1024px) 45vw, 90vw" className="object-contain drop-shadow-[0_24px_30px_rgb(0_0_0/0.25)]" />
              </span>
            </div>
            <span className="flex justify-between gap-4 text-sm leading-relaxed text-muted-foreground">
              <span>
                <span className="font-semibold text-foreground">{bylineOf(work)}</span> · {label}
                <br />
                <em className="font-display text-xl text-foreground group-hover:underline">{work.title}</em>
                {work.original ? `, ${work.original.date}` : ""}
              </span>
              <span className="whitespace-nowrap font-semibold text-foreground">{taka(work.price)}</span>
            </span>
          </Link>
        </Reveal>
      ) : (
        <Reveal eager delay={0.15}>
          <div className="art-mat flex aspect-[4/5] flex-col items-center justify-center gap-4 p-10 text-center lg:max-h-[min(80svh,52rem)] lg:w-full">
            <p className="eyebrow text-muted-foreground">The walls are ready</p>
            <p className="font-display text-3xl leading-snug">The first works are being hung.</p>
            <p className="max-w-xs text-sm text-muted-foreground">Artists are joining now. Make something? Share it here and be among the first.</p>
            <Link href="/register?type=seller" className="mt-2 rounded-full border px-5 py-2 text-sm font-semibold transition-colors hover:bg-soft">
              Join as an artist
            </Link>
          </div>
        </Reveal>
      )}
    </section>
  );
}
