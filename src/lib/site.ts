import { cache } from "react";
import { apiFetch } from "./api";

// Demo shows the sample artists, studios and demo accounts; Live is the real site for real artists and collectors.
// featuredFor: how long a featured work stays featured on the home page
export type SiteState = { mode: "demo" | "live"; testPayments: boolean; featuredFor?: "always" | "week" };

// cached by the site under one tag; switching modes expires it at once (see siteChanged)
export const getSite = cache(() => apiFetch<SiteState>("/site", { next: { tags: ["site", "public"], revalidate: 300 } }).catch((): SiteState => ({ mode: "demo", testPayments: true })));
