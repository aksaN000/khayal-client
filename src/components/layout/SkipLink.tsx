"use client";

// Skips the header, and on a dashboard the sidebar too: a page can mark where its own content starts.
export default function SkipLink() {
  return (
    <a
      href="#content"
      onClick={(event) => {
        const target = document.querySelector<HTMLElement>("[data-skip-target]") ?? document.getElementById("content");
        if (!target) return;
        event.preventDefault();
        target.focus();
        target.scrollIntoView({ block: "start" });
      }}
      className="sr-only z-[100] rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      Skip to content
    </a>
  );
}
