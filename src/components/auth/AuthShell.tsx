import Image from "next/image";

export type AuthArt = {
  src: string;
  width: number;
  height: number;
  title: string;
  artist: string;
  date: string;
  holder: string;
};

const MEDIA = "https://aksan000.github.io/khayal-media/art";

export const AUTH_ART: Record<"login" | "register", AuthArt> = {
  login: {
    src: `${MEDIA}/cma-149083.webp`,
    width: 1135,
    height: 1600,
    title: "Persian calligraphy framed by an ornamental border of flowers, birds, and deer, from the Late Shah Jahan Album",
    artist: "Mir 'Ali Haravi",
    date: "calligraphy c. 1500–1540, border c. 1630–40",
    holder: "Cleveland Museum of Art",
  },
  register: {
    src: `${MEDIA}/cma-679347.webp`,
    width: 1600,
    height: 1299,
    title: "Bird on Pomegranate",
    artist: "Unknown artist",
    date: "1700–1750",
    holder: "Cleveland Museum of Art",
  },
};

export default function AuthShell({
  title,
  subtitle,
  art,
  children,
}: {
  title: string;
  subtitle: string;
  art: AuthArt;
  children: React.ReactNode;
}) {
  return (
    <div className="grid lg:grid-cols-2">
      <aside className="hidden bg-mat lg:block">
        <div className="sticky top-0 flex h-[calc(100svh-5rem)] min-h-[40rem] flex-col gap-10 px-14 py-12 xl:px-20">
          <p className="eyebrow text-muted-foreground">
            A quiet home for Bangladeshi art
          </p>
          {/* the work grows with the panel's height (up to its width), and the work and quote stay together in the middle */}
          <div className="flex min-h-0 flex-1 flex-col justify-center gap-12">
            <figure className="flex shrink-0 flex-col items-center gap-3">
              <div className="max-w-full bg-background p-5 shadow-[0_40px_80px_-60px_rgb(0_0_0/0.45)] xl:p-6">
                <Image
                  src={art.src}
                  alt={`${art.title}, by ${art.artist}`}
                  width={art.width}
                  height={art.height}
                  sizes="(min-width: 1024px) 42vw, 1px"
                  priority
                  className="h-auto max-h-[calc(100svh-33rem)] w-auto max-w-full [@media(max-height:860px)]:max-h-[calc(100svh-22rem)]"
                />
              </div>
              <figcaption className="max-w-sm text-center text-xs text-muted-foreground">
                {art.artist}, <em>{art.title}</em>, {art.date}. {art.holder}.
              </figcaption>
            </figure>
            <blockquote className="max-w-lg [@media(max-height:860px)]:hidden">
              <p className="font-display text-2xl italic leading-snug">
                &ldquo;The artist is the lover of Nature, therefore he is her
                slave and her master.&rdquo;
              </p>
              <footer className="mt-3 text-[13px] text-muted-foreground">
                Rabindranath Tagore, poet and painter, Stray Birds, 1916
              </footer>
            </blockquote>
          </div>
        </div>
      </aside>

      <section className="flex justify-center px-5 py-12 sm:px-8 lg:py-16">
        <div className="w-full max-w-md">
          <h1 className="text-5xl font-medium leading-tight">{title}</h1>
          <p className="mt-3 text-muted-foreground">{subtitle}</p>
          <div className="mt-9">{children}</div>
        </div>
      </section>
    </div>
  );
}
