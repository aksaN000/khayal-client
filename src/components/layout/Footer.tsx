import { Mail, MapPin } from "lucide-react";
import Link from "next/link";
import Logo from "./Logo";
import { getSite } from "@/lib/site";
import InstallApp from "./InstallApp";
import ThemePicker from "./ThemePicker";
import NewsletterForm from "./NewsletterForm";

const COLUMNS = [
  {
    title: "Khayal",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
      { href: "/credits", label: "Image credits" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/listings", label: "Browse art" },
      { href: "/categories", label: "Categories" },
      { href: "/feed", label: "Community feed" },
      { href: "/artists", label: "Artists and studios" },
      { href: "/shows", label: "Online shows" },
      { href: "/rubai", label: "Ask Rubai" },
    ],
  },
];

// Khayal has no social accounts yet; links appear here once it does, so none of them lead to someone else's page
const SOCIALS: { href: string; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [];

export default async function Footer() {
  const { mode, testPayments } = await getSite();
  return (
    <footer className="mt-12 border-t sm:mt-16 print:hidden">
      <div className="mx-auto grid page-width grid-cols-2 gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div className="col-span-2 flex max-w-sm flex-col gap-3 lg:col-span-1">
          <Logo />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Where imagination finds a home. A quiet place where Bangladeshi artists and the people who love their work meet, share and connect.
          </p>
          <ul className="mt-1 space-y-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <MapPin className="size-4" aria-hidden /> Dhaka, Bangladesh
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4" aria-hidden />
              <Link href="/contact" className="hover:text-foreground">
                Write to us
              </Link>
            </li>
          </ul>
          {SOCIALS.length > 0 && (
            <div className="mt-2 flex gap-2.5">
              {SOCIALS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-full border transition-colors hover:bg-soft"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="touch-hits flex flex-col gap-3 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{column.title}</span>
            {column.links.map((link) => (
              <Link key={link.href} href={link.href} className="w-fit transition-colors hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        ))}

        <div className="col-span-2 lg:col-span-1">
          <NewsletterForm />
        </div>

        <div className="col-span-2 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-[13px] text-muted-foreground lg:col-span-4">
          <p>
            © {new Date().getFullYear()} Khayal.{mode === "demo" ? " Sample studios and prints for demonstration." : ""}
            {testPayments ? " Payments run in test mode; no real money moves." : ""}
          </p>
          <div className="flex items-center gap-4">
            <InstallApp variant="footer" />
            <span className="flex items-center gap-2">
              Theme <ThemePicker />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
