import Image from "next/image";

export type AuthArt = { src: string; width: number; height: number; title: string; artist: string; date: string; holder: string };

const MEDIA = "https://aksan000.github.io/khayal-media/art";

export const AUTH_ART: Record<"login" | "register", AuthArt> = {
  login: { src: `${MEDIA}/cmn-os1-14.webp`, width: 1600, height: 1192, title: "Ramnugur, near Bernares, on the River Ganges", artist: "Thomas Daniell", date: "1796", holder: "Yale Center for British Art" },
  register: { src: `${MEDIA}/aic-16564.webp`, width: 1600, height: 1553, title: "Branch of the Seine near Giverny (Mist)", artist: "Claude Monet", date: "1897", holder: "Art Institute of Chicago" },
};

export default function AuthShell({ title, subtitle, art, children }: { title: string; subtitle: string; art: AuthArt; children: React.ReactNode }) {
  return (
    <div className="grid lg:grid-cols-2">
      <aside className="hidden bg-mat lg:block">
        <div className="sticky top-0 flex h-[calc(100svh-5rem)] min-h-[40rem] flex-col justify-between gap-10 px-14 py-12 xl:px-20">
          <p className="eyebrow text-muted-foreground">A quiet home for Bangladeshi art</p>
          <figure className="mx-auto flex w-full max-w-[26rem] flex-col gap-3">
            <div className="bg-background p-6 shadow-[0_40px_80px_-60px_rgb(0_0_0/0.45)]">
              <Image src={art.src} alt={`${art.title}, by ${art.artist}`} width={art.width} height={art.height} sizes="26rem" priority className="h-auto w-full" />
            </div>
            <figcaption className="text-center text-xs text-muted-foreground">
              {art.artist}, <em>{art.title}</em>, {art.date}. {art.holder}, public domain.
            </figcaption>
          </figure>
          <blockquote className="max-w-lg">
            <p className="font-display text-2xl italic leading-snug">
              &ldquo;The artist is the lover of Nature, therefore he is her slave and her master.&rdquo;
            </p>
            <footer className="mt-3 text-[13px] text-muted-foreground">Rabindranath Tagore, poet and painter, Stray Birds, 1916</footer>
          </blockquote>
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
