# Khayal

[![CI](https://github.com/aksaN000/khayal-client/actions/workflows/ci.yml/badge.svg)](https://github.com/aksaN000/khayal-client/actions/workflows/ci.yml)

**Where imagination finds a home.** শিল্পের আবেশ, সৃষ্টির নিবাস।

Khayal (খেয়াল, "imagination") is a calm home for Bangladeshi artists and the people who love their work. Artists share sketches, process and finished pieces. People follow them, talk to them and walk through online shows. When a work speaks to someone, they can bring it home.

**Live site:** https://khayal-art.vercel.app

**Server repository:** https://github.com/aksaN000/khayal-server

<p align="center">
  <img src="docs/screens/home.webp" width="100%" alt="Home: the work of the week, hung in a mat" />
</p>

| A work | Rubai |
|---|---|
| ![A work: edition, studio, and what the studio receives](docs/screens/work.webp) | ![Rubai answers from a few lines with real works and prices](docs/screens/rubai.webp) |
| **The feed** | **A show** |
| ![The feed: process, sketches and new works](docs/screens/feed.webp) | ![A show on view, with a statement and a walk-through](docs/screens/show.webp) |

<details>
<summary>More screenshots</summary>

| Messages | A studio's dashboard |
|---|---|
| ![Messages about a work, with replies and reactions](docs/screens/messages.webp) | ![A studio's dashboard, run by a team with roles](docs/screens/studio-dashboard.webp) |
| **The collection** | **Browse by colour** |
| ![The collection with filters](docs/screens/browse.webp) | ![Browse by colour: the collection in blue](docs/screens/colour.webp) |
| **The colour field** | **A shared collection** |
| ![The colour field: every work as a tile of its colours](docs/screens/colour-field.webp) | ![A collection someone gathered and shared](docs/screens/collection.webp) |
| **How it was made** | **Artists and studios** |
| ![How it was made: a studio's own posts about a work](docs/screens/making.webp) | ![Artists and studios directory with follow buttons and filters](docs/screens/artists.webp) |

</details>

The login page has three one-click demo accounts: Nusrat, an explorer who collects; Nadia, an artist who sells under her own name and prints for Nodi Print Studio; and Tahmina, who runs Rong Atelier with a team. They are shared by every visitor, so whatever a visitor changes with them goes back to the sample state every night. After signing in with one, a small "Things to try" card (bottom left, folded on phones) lists five things that persona can do, ticking each off as it is visited.

## What you can do

**Explore and share**
- A feed with two tabs. Following shows the people you follow, plus their new works. Discover is ordered by your taste and gives a short reason for each suggestion.
- Post kinds (process, sketch, finished work, exhibition visit, thought, or your own kind), with filters for artists, studios and kinds.
- "About the original": many sample works carry the holding museum's own note about the original (Art Institute of Chicago, CC BY 4.0; Cleveland Museum of Art, CC0), kept apart from the studio's words about the print.
- Collections: gather works into named sets for a room, a person or a mood, from any work's page. Private by default; switch one on to show it on your profile with its own shareable page and link preview.
- How it was made: when an artist or studio links posts to a work (process, sketches, proofs), the work's page tells that story, oldest first.
- Browse by colour: nine painted swatches on the home page and in the collection filters (red, earth, gold, green, teal, blue, violet, rose, ink and paper). Each work's families come from the main colours of its first photo, read in the browser when it is added.
- The colour field (/colours): every work as one tile woven from its palette, arranged around the colour wheel or from dark to light, with a spectrum bar that shows how the collection spreads across colour and brings one family forward. A work's Colours panel links to the families it belongs to.
- A closer look at every work and post image: zoom into detail, see it on a wall at its real size, read its colour palette, or take a slow look: about two minutes with eight quiet questions while the view drifts across the picture (it stays still when reduced motion is on).
- Shows online or in person, curated by the Khayal team, verified artists and studios. On view: a closing countdown and a Walk through mode, one work at a time. Coming soon: a first look and a Remind me button that notifies on opening day. Past: kept in the archive as they were hung. In-person shows give the venue, a map link, the opening reception and calendar links.

**People**
- Profiles for artists and studios, followers and following lists, an Artists directory, and "Suggested for you" with a reason for each person.
- Private messages: message anyone from their profile, or "Ask the artist" from a work. Reply to a particular message, react, send photos, edit for 15 minutes or unsend for an hour, see when the other person is typing, and pin, mute or archive conversations. On a computer, conversations also open as small chat windows that stay open while you browse.
- Settings: a hidden profile, private follower lists, show or hide your city, who can comment, message you or invite you to a studio, read receipts (off for one side means off for both), signing reviews with your name or as a collector in your city, showing your studios on your profile, keeping your profile out of search engines, personalised suggestions, notifications, blocking, password, signing out other devices, downloading your data, closing your account, and 14 colour themes.

**Artists**
- Anyone can switch on "I make art" and start sharing. Verification (the tick) is separate from opening a shop, so hobbyists can be verified without selling.
- A shop can sell under the artist's own name or a studio name, and switch later.
- Works are originals or numbered editions that count down. Every work is reviewed before it appears.
- "Draft with Rubai" writes a first description from the artist's own notes, the details they filled in and up to three photos, and says what to check.
- Custom pieces: artists who sell on Khayal, under their own name or a studio, can be open for custom pieces, so people can ask them to make something new just for them. The request is a short brief that arrives as a message. When the piece is finished, the artist offers it in the conversation; only that person can see it, and they collect it through the normal checkout.
- Profiles show the works studios credit to the artist ("Made by" on originals, "Printed by" on prints) and the shows they have been in.
- Verified artists propose shows from their dashboard; the Khayal team publishes them or sends them back with a note.

**Studios**
- A studio is its own account with a page, works, orders, followers, reviews and an inbox, always owned by a real person who can hand it over.
- The owner invites people and names the roles the studio needs, each with its own rights: works, orders, messages, posts and comments, shows, the team, the studio page.
- One shared inbox: everyone whose role covers messages answers as the studio, each reply signed with their name. Order steps show who took them.
- "Use Khayal as" in the account menu switches between yourself and each studio you belong to. The header, dashboard, messages, chat windows, posts and comments follow the choice; collecting stays personal. Anything your role does not cover is said where you act.
- Rules for the edge cases: nobody can message, buy from or review a studio they are part of, or be notified about their own action in it.

**Dashboard**
- One dashboard for everything a person does. Everyone has an Overview and Collecting (purchases, saved works and collections, reviews). Artists with a shop add Your works and Business (a business overview and sales). Studios have their own dashboard per role.

**Collecting**
- Checkout holds a work for 30 minutes. Payment is confirmed on the server (Stripe test mode: card 4242 4242 4242 4242, any future date, any CVC).
- The artist ships with a photo of the packed parcel, which the buyer sees with the order. An order that is not shipped within 5 days is cancelled and refunded automatically. Problems can be reported with photos within 48 hours of delivery, and the team decides after hearing both sides.
- Reviews come only from people who received the work.

**Rubai**, the assistant, finds works by mood, room, light and budget (text and image embeddings), or by a photo you show it (a room, a sunset, a fabric; made small in the browser and never saved), and answers questions about how the site works, with links to the right page.

**Roles:** explorer, artist (an explorer with "I make art" on), shop owner (an artist with an approved shop under their own name), studio member (with the rights of their role) and admin. Admins review works, applications, show proposals, reports and reviews, curate shows, feature works on the home page (and choose whether a feature lasts until removed or one week), and can pick the work of the week. They can verify an artist or remove a tick with a reason, open or close a shop, take a work down with a reason, put hidden content back, read the Letters sign-ups, and see a Team log of every action the team takes.

**Screens.** Responsive from phones to very wide monitors: pages widen in steps (1240, 1408 and 1664 px, the `page-width` utility), grids gain a column on the widest screens, reading columns such as the feed stay narrow on purpose, and dashboards use the full width.

## Stack

Next.js 16 (App Router, React 19, React Compiler), TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion, Better Auth (email and Google), MongoDB.

## Architecture

```mermaid
flowchart TB
  B([Browser])
  subgraph V["Vercel, Mumbai"]
    C["Next.js app<br/>pages, Better Auth, link previews"]
    A["Express API<br/>modules, actAs, daily job"]
  end
  subgraph D["MongoDB Atlas, Mumbai"]
    S[(Sessions)]
    M[(Data and Vector Search)]
  end
  subgraph X["Services"]
    G[Gemini: Rubai, embeddings, drafts]
    P[Stripe and SSLCommerz, test mode]
    Y[Ably: live pings]
  end
  B --> C
  B -- "15-minute JWT" --> A
  C -- "server rendering" --> A
  C --> S
  A --> M
  A --> G
  A --> P
  A --> Y
  Y -. "own channel only" .-> B
  B --> I[GitHub Pages: public-domain art]
```

- **Auth.** Better Auth runs inside this app and stores sessions in MongoDB. The browser exchanges its session for a 15-minute JWT that the API verifies with this app's public keys (`/api/auth/jwks`). Closing an account runs Better Auth's `deleteUser`, whose `beforeDelete` hook asks the API to erase the person's data first, using a secret only the two servers know.
- **Data fetching.** Public pages are server-rendered and revalidated every 60 seconds. Signed-in data is fetched in the browser with the JWT.
- **Live updates.** After sign-in the browser opens one Ably connection (`@ably/pubsub-device`) with a short-lived token from the API that can only listen to the person's own channel. The API sends a small ping when a message, read receipt or notification is for them, and the page fetches the change through the normal API, so new messages, the unread badge and the bell update in under a second. Polling stays as a fallback: an open thread checks every 4 seconds while active (easing to 10 and 20 when quiet, and 20 or more while the live connection is up), the inbox every 15 and the badge every 30, only while the tab is visible.
- **Acting for a studio.** The browser sends an `x-act-as` header with the studio's id; the API checks the person's role there before acting as the studio. On a studio's dashboard the header comes from the address. Elsewhere it comes from the identity chosen in the account menu (`src/lib/identity.ts`), which the dashboard keeps in step with the address.
- **Demo and Live.** `getSite()` reads the mode and whether payments use test keys from the API, cached under the `site` and `public` tags. The admin switch calls a server action that expires both, so every page shows the new state on its next request. Live removes the demo logins and all sample wording (footer, Contact, Terms, Image credits), and empty home sections explain what will appear.
- **Chat windows** are a small store in `src/lib/chat-dock.ts` (kept for the browser session) rendered by `ChatDock`, which reuses the same thread view as the Messages page. Only the windows that fit are mounted (none on phones, two on laptops, three on wide screens), so a window you cannot see never marks a conversation as read, and nothing renders until the "Use Khayal as" choice has loaded. Opening a conversation that is already in another window brings that one forward instead.
- **Thread polling** runs one request at a time (a live ping that arrives mid-request runs straight after it) and keeps `after` at the last message number it has without a gap, so a message saved a moment late is still fetched. A hidden tab polls with `seen=0`, so nothing counts as read until it is on screen. The custom piece dialog keeps one `clientId` until the offer goes through, so a retry after a lost reply never makes a second piece.
- **Images.** Sample artworks are public-domain and CC0 images served from GitHub Pages in two sizes; the custom `next/image` loader (`src/lib/image-loader.ts`) picks the 640px copy for small widths and the 1600px one above. Uploads go to imgbb. *Production path:* one object store with an image CDN for both. Every sample image is credited on the Image credits page.
- **Link previews.** `opengraph-image.tsx` files draw a card for the site, each show and each artist in the paper theme with `next/og`. Fonts are fetched from Google Fonts with only the letters used; the Bangla wordmark is a small image drawn by a browser (`src/lib/og-bangla.ts`), because the preview renderer cannot shape Bangla.
- **First paint.** Only the fonts the first screen needs are preloaded (theme-only and Bangla fonts load when used), and the feed's first Discover page comes with the HTML for signed-out visitors.
- **Rubai's knowledge** of the site lives in the API (`src/module/rubai/knowledge.ts`). When a feature changes, update it along with the About, Terms and Contact pages.

## Project structure

```
src/app/                  routes (feed, artists, people, listings, shows, messages, rubai, dashboard/{user,seller,studio,admin}, ...)
src/components/<area>/    community, messages, art (viewer and inspector), show, dashboard, home, layout, rubai, ui
src/lib/                  auth, API helpers, shared types and small stores (live follow state, unread messages)
scripts/                  create-demo-users.ts
```

## Tests

`npm test` runs the unit tests in `tests/` with Node's built-in test runner: the colour families (the same rules as the API), the image loader's small copies, edition availability, time-ago labels and the sign-in messages. CI runs them, along with the typecheck and lint, on every push. The API's integration tests live in the [server repository](https://github.com/aksaN000/khayal-server).

## Running locally

1. `npm install`
2. Create `.env.local`:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI`, `DB_NAME` | the same database as the API (`khayal_dev` locally) |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | sessions and the JWT issuer (`http://localhost:3000`) |
| `NEXT_PUBLIC_API_URL` | the API (`http://localhost:5000`) |
| `INTERNAL_SECRET` | the same value as the API, for closing accounts |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_GOOGLE_ENABLED` | optional Google sign-in |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the admin account created by the script below |

3. `npm run demo-users` creates the demo explorer, the demo artist and the admin. Then run `npm run seed` in the API.
4. `npm run dev` and open http://localhost:3000

`npm run lint` checks the code. GitHub Actions runs type generation, the TypeScript check and lint on every push. The end-to-end tests live in the API repository.

## Deploying

Pushing does not deploy. Run `vercel --prod --yes` in this folder. The site runs in Mumbai (`bom1`), next to the database and the API.

## Credits

Artworks in the sample catalogue are in the public domain, and photos in sample posts are free to use (CC0 or public domain). Each one is credited with its source on the [Image credits](https://khayal-art.vercel.app/credits) page. The sample artists and studios are fictional.

## License

Copyright (c) 2026 Aksan Gony Alif. All rights reserved.

The source code is public so it can be read and reviewed. Copying, modifying, redistributing or running it, in whole or in part, needs written permission.
