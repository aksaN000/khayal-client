import Hero from "@/components/home/Hero";
import { ArtistInvite, type ArtistSummary, CategoryStrip, ColourStrip, FeaturedArtists, HowItWorks, Quote, WhyKhayal, WorksGrid } from "@/components/home/Sections";
import { apiFetch } from "@/lib/api";
import type { Category, Listing, Page } from "@/lib/listing";
import { getSite } from "@/lib/site";

const empty: Page<Listing> = { items: [], meta: { page: 1, limit: 0, total: 0, totalPages: 1 } };

function fetchWorks(query: string) {
  return apiFetch<Page<Listing>>(`/listings?${query}`).catch(() => empty);
}

export default async function HomePage() {
  const [featured, week, latest, trending, categories, artists, site, facets] = await Promise.all([
    fetchWorks("featured=true&sort=popular&limit=6"),
    apiFetch<{ work: Listing; chosen: boolean } | null>("/listings/week").catch(() => null),
    fetchWorks("sort=newest&limit=5"),
    // the week's most viewed works, counted day by day on the server
    apiFetch<Listing[]>("/listings/trending?limit=10").catch(() => [] as Listing[]),
    apiFetch<Category[]>("/categories").catch(() => [] as Category[]),
    apiFetch<ArtistSummary[]>("/artists?limit=4").catch(() => [] as ArtistSummary[]),
    getSite(),
    apiFetch<{ colours: string[] }>("/listings/facets").catch(() => null),
  ]);

  const workOfTheWeek = week?.work ?? featured.items[0] ?? null;
  const featuredRest = featured.items.filter((item) => item._id !== workOfTheWeek?._id).slice(0, 5);
  const latestIds = new Set(latest.items.map((item) => item._id));
  // the hero is already on top of the page, and new works prefer their own row; the section waits for a week with views
  const trendingPool = trending.filter((item) => item._id !== workOfTheWeek?._id);
  const trendingShown = [...trendingPool.filter((item) => !latestIds.has(item._id)), ...trendingPool.filter((item) => latestIds.has(item._id))].slice(0, 5);

  return (
    <div className="mx-auto page-width px-5 sm:px-8">
      {/* chosen by the team or featured; otherwise the newest work opens the page under its own name */}
      <Hero work={workOfTheWeek ?? latest.items[0] ?? null} label={week?.chosen || workOfTheWeek?.isFeatured ? "Work of the week" : "New on Khayal"} />
      <Quote
        bordered
        text="Colour or brick and stone, harp or word and sound: the miracle of art is born of the heart's blood."
        by="Allama Iqbal, Masjid-e-Qurtuba, 1935 · translated from the Urdu"
      />
      {/* only works the team really featured; with none, the section waits rather than repeat Just listed */}
      {featuredRest.length > 0 && (
        <WorksGrid
          title="Featured works"
          text={site.featuredFor === "week" ? "Chosen by our team this week, from miniatures to woodblocks." : "Chosen by our team, from miniatures to woodblocks."}
          href="/listings"
          linkLabel="See the whole collection"
          works={featuredRest}
          empty=""
        />
      )}
      <HowItWorks />
      <CategoryStrip categories={categories.filter((category) => category.availableCount > 0).slice(0, 6)} />
      <ColourStrip available={facets?.colours ?? null} />
      <WorksGrid
        title="Just listed"
        text="The newest works to arrive on Khayal."
        href="/listings?sort=newest"
        linkLabel="See everything new"
        works={latest.items}
        empty="New works will appear here as soon as they are approved."
      />
      {trendingShown.length > 0 && (
        <WorksGrid
          title="Trending now"
          text="The works people are looking at most this week."
          href="/listings?sort=popular"
          linkLabel="Most viewed of all time"
          works={trendingShown}
          empty=""
        />
      )}
      <FeaturedArtists artists={artists} />
      <WhyKhayal />
      <ArtistInvite />
      <Quote text="I feel that there's nothing more genuinely artistic than to love people." by="Vincent van Gogh, letter to his brother Theo, Arles, 18 September 1888" />
    </div>
  );
}
