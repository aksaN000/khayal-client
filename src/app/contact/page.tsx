import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Questions about a work, an order, or joining Khayal as an artist? Write to us." };

const FAQ = [
  { q: "Where is my order?", a: "Open My purchases in your dashboard to see where your work is, with the studio's photo of the packed parcel." },
  { q: "Can I talk to an artist before collecting?", a: "Yes. Use \"Ask the artist\" or \"Ask the studio\" on any work, or \"Message\" on their profile. Keep payment inside checkout so you stay protected." },
  { q: "How do I join as an artist?", a: "Switch on \"I make art\" in Dashboard > My profile to start sharing. For the verified tick or a shop, open Get verified in your dashboard and send an ID and a few photos of work in progress." },
  { q: "Can I close my account?", a: "Yes, from Dashboard > Settings > Close account. Your profile, posts, comments and follows are removed straight away. Download your data first if you want a copy. If you have an open shop or an order on its way, write to us below and we will help." },
  { q: "Is my payment safe?", a: "Payments are confirmed with the payment gateway on our server, and you can cancel for a full refund until a work ships." },
  { demo: true, q: "Are the sample studios real?", a: "No. The sample artists, studios and their prints show how Khayal works. Every artwork comes from a museum collection and every photo is credited on the Image credits page." },
];

export default async function ContactPage() {
  const { mode } = await getSite();
  const faq = FAQ.filter((item) => !("demo" in item) || mode === "demo");
  return (
    // Phones read intro, then the form, then the questions; from lg the questions sit under the intro beside the form.
    <div className="mx-auto grid page-width gap-10 px-5 pb-16 pt-10 sm:gap-14 sm:px-8 sm:pt-16 lg:grid-cols-2">
      <div className="flex flex-col gap-6 lg:col-start-1">
        <p className="eyebrow text-muted-foreground">Contact</p>
        <h1 className="text-5xl leading-tight sm:text-6xl">Come say hello.</h1>
        <p className="text-[17px] leading-relaxed text-muted-foreground">
          Questions about a work, an order, or joining as an artist? Write to us and a person on the Khayal team will reply, usually within a day.
        </p>
        <p className="border-y py-5 text-[15px]">
          <span className="font-semibold">Studio</span> <span className="text-muted-foreground">Dhaka, Bangladesh</span>
        </p>
      </div>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <ContactForm />
      </div>
      <div className="flex flex-col gap-6 lg:col-start-1">
        <h2 className="text-3xl">Before you write</h2>
        <dl className="flex flex-col gap-5">
          {faq.map((item) => (
            <div key={item.q}>
              <dt className="font-semibold">{item.q}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{item.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
