import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { SAMPLE_PHOTOS } from "@/lib/sample-photos";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Image credits", description: "Every sample image on Khayal is a public-domain museum work. Here is where each one comes from." };

type Credit = {
  _id: string;
  title: string;
  category: { name: string };
  original: { artist: string; title: string; date: string; holder: string; sourceUrl: string; license: string };
};

export default async function CreditsPage() {
  const [credits, { mode }] = await Promise.all([apiFetch<Credit[]>("/listings/credits").catch(() => [] as Credit[]), getSite()]);
  const live = mode === "live";
  const holders = [...new Set(credits.map((credit) => credit.original.holder))];

  return (
    <div className="mx-auto page-width px-5 pb-16 pt-16 sm:px-8">
      <h1 className="text-5xl leading-tight sm:text-6xl">Image credits</h1>
      {credits.length === 0 ? (
        <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-muted-foreground">
          Works on Khayal are the artists&rsquo; own. When a print is made after a museum work, the museum is named on its page and listed here.
        </p>
      ) : (
        <>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-muted-foreground">
            The sample studios on Khayal sell fine-art prints of public-domain works. Each image below was released into the public domain by the museum that holds the original: {holders.join(", ")}.
            We thank them for sharing these works with everyone.
          </p>
          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[15px]">
              <thead className="border-b text-sm text-muted-foreground">
                <tr>
                  <th className="py-3 pr-4 font-medium">Work</th>
                  <th className="py-3 pr-4 font-medium">Artist and date</th>
                  <th className="py-3 pr-4 font-medium">Held by</th>
                  <th className="py-3 font-medium">Licence</th>
                </tr>
              </thead>
              <tbody>
                {credits.map((credit) => (
                  <tr key={credit._id} className="border-b align-top">
                    <td className="py-3 pr-4">
                      <Link href={`/listings/${credit._id}`} className="font-display text-lg italic hover:underline">
                        {credit.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {credit.original.artist}, {credit.original.date}
                    </td>
                    <td className="py-3 pr-4">
                      <a href={credit.original.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:underline">
                        {credit.original.holder} <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    </td>
                    <td className="py-3 text-muted-foreground">{credit.original.license}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-20 text-4xl">Notes about the originals</h2>
          <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-muted-foreground">
            &ldquo;About the original&rdquo; on a work&rsquo;s page is the holding museum&rsquo;s own note, shown as they wrote it. Notes from the Cleveland Museum of Art are shared under CC0. Notes
            from the Art Institute of Chicago are shared under{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-4">
              CC BY 4.0
            </a>
            , and each one is credited where it appears.
          </p>
        </>
      )}

      {!live && (
        <>
          <h2 className="mt-20 text-4xl">Photos in sample posts</h2>
          <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-muted-foreground">
            The sample artists and studios share photos of tools, studios, classes and places. These are free-to-use photos (CC0 or public domain) by the photographers below, not the sample
            accounts&rsquo; own work.
          </p>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[15px]">
              <thead className="border-b text-sm text-muted-foreground">
                <tr>
                  <th className="py-3 pr-4 font-medium">Photo</th>
                  <th className="py-3 pr-4 font-medium">By</th>
                  <th className="py-3 font-medium">Licence</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_PHOTOS.map((photo) => (
                  <tr key={photo.slug} className="border-b align-top">
                    <td className="py-3 pr-4">
                      <a href={photo.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
                        {photo.title} <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden />
                      </a>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{photo.creator}</td>
                    <td className="py-3 text-muted-foreground">{photo.license}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
