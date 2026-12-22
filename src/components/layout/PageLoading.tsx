// The "Preparing the gallery" screen while a page that fetches data loads. It sits in each such route's loading.tsx,
// not at the root, so fixed pages (privacy, terms, about, credits, contact) arrive as plain HTML with no placeholder.
export default function Loading() {
  return (
    <div className="flex min-h-[50svh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <span className="relative block h-1 w-40 overflow-hidden rounded-full bg-soft">
        <span className="absolute inset-y-0 left-0 w-1/3 animate-[brush_1.4s_ease-in-out_infinite] rounded-full bg-primary" />
      </span>
      <span className="text-sm text-muted-foreground">Preparing the gallery</span>
    </div>
  );
}
