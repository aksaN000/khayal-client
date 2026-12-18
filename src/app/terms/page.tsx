import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms", description: "The simple rules that keep Khayal fair for artists and collectors." };

const SECTIONS = [
  {
    title: "Who can do what",
    items: [
      "Anyone with an account can follow artists, share work they love, comment, message and collect.",
      "Only verified artists and studios can offer work. Verification needs an ID and proof that the work is their own.",
      "Every listing is reviewed by our team before it appears, and again whenever its photos or description change.",
    ],
  },
  {
    title: "Collecting a work",
    items: [
      "Prices are set by the studio and include no hidden charges. Delivery is shown before you pay.",
      "A work is held for you for 30 minutes while you pay, so two people cannot pay for the same piece.",
      "Payment is confirmed with the payment gateway on our server before the order is confirmed.",
    ],
  },
  {
    title: "Your protection",
    items: [
      "Cancel any time before a work ships for a full refund.",
      "If a studio does not ship within 5 days, the order is cancelled and refunded automatically.",
      "If a work arrives damaged or not as described, report it within 48 hours with photos. Our team decides fairly after hearing both sides.",
      "If you do not confirm delivery or report a problem within 7 days of shipping, the order is marked delivered.",
    ],
  },
  {
    title: "For artists and studios",
    items: [
      "Studios keep 88% of every sale. The remaining 12% keeps Khayal running.",
      "Only post work you made yourself, or public-domain work you have the right to reproduce, credited properly.",
      "Accounts that copy other artists' work, mislead collectors or harass people are suspended.",
    ],
  },
  {
    title: "This demonstration",
    items: [
      "Khayal is a student project. Payments run in test mode and no real money moves.",
      "The sample studios are fictional. Their prints use public-domain museum images, credited on the Image credits page.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-16 sm:px-8">
      <h1 className="text-5xl leading-tight sm:text-6xl">Terms</h1>
      <p className="mt-4 text-[17px] text-muted-foreground">The simple rules that keep Khayal fair for artists and collectors.</p>
      {SECTIONS.map((section) => (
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
