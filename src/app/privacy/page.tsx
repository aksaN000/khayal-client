import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy", description: "What Khayal keeps about you, why, who helps us run it, and how to take it with you or delete it." };

const SECTIONS = [
  {
    title: "What we keep",
    items: [
      "Your account: name, email, profile photo, and the password you choose (stored only as a secure hash), or your Google sign-in.",
      "What you share: posts, comments, works, collections, follows, appreciations and reviews, with the privacy choices you set.",
      "Orders: the delivery name, phone number and address you give at checkout, so the artist or studio can send the work, and the order's timeline.",
      "Messages: your conversations with artists, collectors and studios, including any photos you send.",
      "Artist verification: the ID document and proof of work photos you send when you apply. Only the Khayal team is shown them, and they are removed from your application once it is decided.",
      "Views of works, counted so popular works and your own taste can be shown back to you.",
    ],
  },
  {
    title: "What we do not keep",
    items: [
      "Card and mobile wallet numbers. Payments are handled by Stripe, or by SSLCommerz for bKash, Nagad and local cards when it is offered at checkout; Khayal only receives whether the payment went through.",
      "Your Rubai conversations. They stay in your browser for the session and are not saved on our server.",
      "Photos you use with Find works like a photo. They are compared once and not stored.",
    ],
  },
  {
    title: "Who helps us run Khayal",
    items: [
      "MongoDB Atlas stores the database, and Vercel runs the site and its server.",
      "Stripe takes card payments, and SSLCommerz takes local payments when it is offered. imgbb hosts the photos you upload, at unlisted links.",
      "Google Gemini answers Rubai's questions and reads photos for photo search. Please do not put personal details such as phone numbers or addresses in what you ask Rubai.",
      "Ably delivers live updates such as new messages. Google sign-in is used only if you choose it.",
    ],
  },
  {
    title: "Who sees what",
    items: [
      "Artists and studios see the delivery details of orders for their own works, and nothing else about you.",
      "Your profile, followers, city and who can message or comment are yours to set in Settings, including a fully hidden profile.",
      "The Khayal team sees what it needs to review works, settle problems with orders and keep the site safe, and every action it takes is recorded in a team log.",
      "We never sell your information.",
    ],
  },
  {
    title: "Your choices",
    items: [
      "Download everything you shared as a file, any time, from Settings.",
      "Close your account from Settings. Your profile, posts, comments and follows are removed at once; orders stay with the artist for their records, without your name or address.",
      "Khayal keeps you signed in with a cookie, and remembers small choices such as your theme in your browser. There are no advertising or tracking cookies.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-16 sm:px-8">
      <h1 className="text-5xl leading-tight sm:text-6xl">Privacy</h1>
      <p className="mt-4 text-[17px] text-muted-foreground">What Khayal keeps about you, why, who helps us run it, and how to take it with you or delete it.</p>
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
      <p className="mt-12 text-[16px] text-muted-foreground">
        Questions about your information? Write to us on the{" "}
        <Link href="/contact" className="font-medium text-foreground underline underline-offset-4">
          contact page
        </Link>
        .
      </p>
    </div>
  );
}
