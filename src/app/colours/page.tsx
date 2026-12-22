import type { Metadata } from "next";
import ColourField, { type FieldWork } from "@/components/browse/ColourField";
import { apiFetch } from "@/lib/api";

export const metadata: Metadata = {
  title: "The colour field",
  description: "Every work on Khayal as one field of colour, arranged around the colour wheel or from dark to light.",
};

export default async function ColoursPage() {
  const works = await apiFetch<FieldWork[]>("/listings/spectrum").catch(() => [] as FieldWork[]);

  return (
    <div className="mx-auto page-width px-5 pb-16 sm:px-8">
      <section className="max-w-2xl pb-10 pt-8 sm:pt-14">
        <h1 className="text-5xl leading-none sm:text-6xl">The colour field</h1>
        <p className="mt-4 text-muted-foreground">
          All {works.length} works on Khayal, each tile woven from the colours of its photo. Arrange them around the colour wheel or from dark to light, and open any tile to visit the work.
        </p>
      </section>
      {works.length === 0 ? <p className="bg-mat p-10 text-center text-muted-foreground">The field fills in as works are added.</p> : <ColourField works={works} />}
    </div>
  );
}
