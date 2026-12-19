import type { Metadata } from "next";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Terms", description: "The simple rules that keep Khayal fair for artists and collectors." };

const SECTIONS = [
  {
    title: "Who can do what",
    items: [
      "Anyone with an account can follow artists, appreciate and save works, comment, message and collect.",
      "Anyone who makes art can switch on \"I make art\" and share their work, sketches and process, for free and with no shop needed.",
      "Only artists and studios with an approved shop can offer work. A shop needs an ID and proof that the work is their own.",
      "Every listing is reviewed by our team before it appears, and again whenever its photos or description change.",
    ],
  },
  {
    title: "Collecting a work",
    items: [
      "Prices are set by the artist or studio and include no hidden charges. Delivery is shown before you pay.",
      "A work is held for you for 30 minutes while you pay, so two people cannot pay for the same piece.",
      "Payment is confirmed with the payment gateway on our server before the order is confirmed.",
    ],
  },
  {
    title: "Your protection",
    items: [
      "Cancel any time before a work ships for a full refund.",
      "If the artist or studio does not ship within 5 days, the order is cancelled and refunded automatically.",
      "If a work arrives damaged or not as described, report it within 48 hours with photos. Our team decides fairly after hearing both sides.",
      "If you do not confirm delivery or report a problem within 7 days of shipping, the order is marked delivered.",
    ],
  },
  {
    title: "For artists and studios",
    items: [
      "Artists and studios keep 88% of every sale. The remaining 12% keeps Khayal running.",
      "Only post work you made yourself, or public-domain work you have the right to reproduce, credited properly.",
      "Accounts that copy other artists' work, mislead collectors or harass people are suspended.",
    ],
  },
  {
    title: "Your account and your data",
    items: [
      "You choose who sees your profile, your followers and your city, and who can comment or message you, from Settings.",
      "Keep payments inside Khayal. Never pay an artist directly from a message: only checkout protects your money.",
      "You can download everything you shared as a file at any time from Settings.",
      "You can close your account from Settings. Your profile, posts, comments and follows are removed at once. Orders stay with the artist for their records, without your name or address.",
    ],
  },
  {
    title: "This demonstration",
    items: [
      // shown only while payments are in test mode
      "TEST:Khayal is a student project. Payments run in test mode and no real money moves.",
      // shown only in Demo mode
      "DEMO:The sample artists and studios are fictional. Their works and posts use public-domain and CC0 images, credited on the Image credits page.",
    ],
  },
];

export default async function TermsPage() {
  const { mode, testPayments } = await getSite();
  const keep = (item: string) => (item.startsWith("TEST:") ? testPayments : item.startsWith("DEMO:") ? mode === "demo" : true);
  const sections = SECTIONS.map((section) => ({ ...section, items: section.items.filter(keep).map((item) => item.replace(/^(TEST|DEMO):/, "")) })).filter((section) => section.items.length);
  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-16 sm:px-8">
      <h1 className="text-5xl leading-tight sm:text-6xl">Terms</h1>
      <p className="mt-4 text-[17px] text-muted-foreground">The simple rules that keep Khayal fair for artists and collectors.</p>
      {sections.map((section) => (
        <section key={section.title} className="mt-12">
          <h2 className="text-3xl">{section.title}</h2>
          <ul className="mt-4 flex list-disc flex-col gap-2.5 pl-5 text-[16px] leading-relaxed text-muted-foreground marker:text-primary">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
