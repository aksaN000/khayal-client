import StillLife from "@/components/art/StillLife";

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid lg:grid-cols-2">
      <aside className="hidden bg-mat lg:block">
        <div className="sticky top-0 flex h-[calc(100svh-5rem)] min-h-[40rem] flex-col justify-between gap-10 px-14 py-12 xl:px-20">
          <p className="eyebrow text-muted-foreground">A quiet home for Bangladeshi art</p>
          <div className="mx-auto w-full max-w-[22rem] bg-background p-8 shadow-[0_40px_80px_-60px_rgb(0_0_0/0.45)]">
            <StillLife palette="field" />
          </div>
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
