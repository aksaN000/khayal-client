import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { WhyKhayal } from "@/components/home/Sections";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { apiFetch } from "@/lib/api";
import type { Listing, Page } from "@/lib/listing";

export const metadata: Metadata = {
  title: "About us",
  description: "Khayal means imagination. A home where Bangladeshi artists show their work, meet the people who love it, and offer it with care.",
};

const PILLARS = [
  { title: "Show", text: "Every artist gets a profile for their story, sketches and process. Studios get a page and a team of their own, each with roles the studio names itself, always owned by a real, verified person." },
  { title: "Connect", text: "Follow artists, appreciate and comment on their work, write to them privately or ask for a commission, and find new people through the Artists directory and suggestions that learn what you love." },
  { title: "Collect", text: "Verified artists and studios offer originals and numbered prints, with safe payment, tracked delivery and help if something goes wrong." },
  { title: "Exhibit", text: "Shows curated by studios, artists and our team, online or on the walls of a real space. Walk through one work at a time, or visit the room." },
];

export default async function AboutPage() {
  const featured = await apiFetch<Page<Listing>>("/listings?featured=true&sort=popular&limit=2").catch(() => null);
  const work = featured?.items[1] ?? featured?.items[0];

  return (
    <div className="mx-auto page-width px-5 sm:px-8">
      <section className="grid items-center gap-14 pb-24 pt-16 lg:grid-cols-[1.1fr_1fr]">
        <Reveal className="flex flex-col gap-6">
          <p className="eyebrow text-muted-foreground">About Khayal</p>
          <h1 className="text-[3.2rem] font-normal leading-[1.05] sm:text-[4.2rem]">
            Where imagination
            <br />
            <em className="font-light">finds a home.</em>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            <span lang="fa" className="text-foreground">
              خیال
            </span>{" "}
            ·{" "}
            <span lang="bn" className="text-foreground">
              খেয়াল
            </span>
            : imagination. The word travels from Persian into Urdu and Bangla, and every work of art begins as one: a picture in someone&apos;s mind
            before it reaches paper, clay or cloth. Khayal is a home for those pictures and the people who make them, where Bangladeshi artists show
            their work, meet the people who love it, and offer it with care.
          </p>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="art-mat relative aspect-[4/5] p-6 sm:p-12">
            {work?.images[0] && (
              <span className="relative block size-full">
                <Image src={work.images[0].url} alt={work.images[0].alt ?? work.title} fill priority sizes="(min-width: 1024px) 40vw, 90vw" className="object-contain" />
              </span>
            )}
          </div>
        </Reveal>
      </section>

      <section className="grid gap-8 border-t py-12 sm:gap-10 sm:py-20 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <p className="eyebrow mb-3 text-muted-foreground">Why the name</p>
          <h2 className="text-4xl leading-tight sm:text-5xl">
            Same raag,
            <br />
            <em>a different khayal.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-[17px] leading-relaxed text-muted-foreground">
            Khayal is also the name of a form of Hindustani classical music. Singers take the same raag and each finds their own way through it, so no
            two performances are alike. We think art works the same way: the same river, the same monsoon, the same city, seen a hundred different ways.
            Every artist here brings their own.
          </p>
        </Reveal>
      </section>

      <section className="border-t py-12 sm:py-20">
        <h2 className="mb-11 text-4xl sm:text-5xl">Four things you can do here</h2>
        <Stagger className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <StaggerItem key={pillar.title} className="flex flex-col gap-3 border-t-2 border-foreground pt-5">
              <span className="font-display text-3xl">{pillar.title}</span>
              <span className="text-[15px] leading-relaxed text-muted-foreground">{pillar.text}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <WhyKhayal />

      <section className="border-t py-14 text-center sm:py-24">
        <Reveal>
          <p className="mx-auto max-w-3xl font-display text-3xl italic leading-snug sm:text-4xl">
            &ldquo;The artist is the lover of Nature, therefore he is her slave and her master.&rdquo;
          </p>
          <p className="eyebrow mt-5 text-muted-foreground">Rabindranath Tagore, poet and painter, Stray Birds, 1916</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/listings" className="flex h-12 items-center justify-center rounded-full bg-primary px-7 font-semibold max-sm:w-full text-primary-foreground">
              Explore the collection
            </Link>
            <Link href="/contact" className="flex h-12 items-center justify-center rounded-full border px-6 font-semibold max-sm:w-full hover:bg-soft">
              Write to us
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
