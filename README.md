# Khayal

**Where imagination finds a home.** শিল্পের আবেশ, সৃষ্টির নিবাস।

Khayal (খেয়াল, "imagination") is a calm home for Bangladeshi artists and the people who love their work. Artists share sketches, process and finished pieces. People follow them, talk to them and walk through online shows. When a work speaks to someone, they can bring it home.

Live: https://khayal-art.vercel.app · API repository: [khayal-server](https://github.com/aksaN000/khayal-server)

The login page has one-click demo accounts: an explorer and an artist with a studio.

## What you can do

**Explore and share**
- A feed with two tabs. Following shows the people you follow, plus their new works. Discover is ordered by your taste and gives a short reason for each suggestion.
- Post kinds (process, sketch, finished work, exhibition visit, thought, or your own kind), with filters for artists, studios and kinds.
- A closer look at every work and post image: zoom into detail, see it on a wall at its real size, and read its colour palette.
- Online shows with a curator's statement and a Walk through mode, one work at a time.

**People**
- Profiles for artists and studios, followers and following lists, an Artists directory, and "Suggested for you" with a reason for each person.
- Private messages: message anyone from their profile, or "Ask the artist" from a work. New messages, unread counts and "Seen" update instantly.
- Settings: a hidden profile, private follower lists, show or hide your city, who can comment and who can message you, personalised suggestions, notifications, blocking, password, signing out other devices, downloading your data, closing your account, and 14 colour themes.

**Artists**
- Anyone can switch on "I make art" and start sharing. Verification (the tick) is separate from opening a shop, so hobbyists can be verified without selling.
- A shop can sell under the artist's own name or a studio name, and switch later.
- Works are originals or numbered editions that count down. Every work is reviewed before it appears.
- "Draft with Rubai" writes a first description from the artist's own notes, the details they filled in and up to three photos, and says what to check.

**Collecting**
- Checkout holds a work for 30 minutes. Payment is confirmed on the server (Stripe test mode: card 4242 4242 4242 4242, any future date, any CVC).
- The artist ships with a photo of the packed parcel. An order that is not shipped within 5 days is cancelled and refunded automatically. Problems can be reported with photos within 48 hours of delivery, and the team decides after hearing both sides.
- Reviews come only from people who received the work.

**Rubai**, the assistant, finds works by mood, room, light and budget (text and image embeddings), and answers questions about how the site works, with links to the right page.

**Roles:** explorer, artist (an explorer with "I make art" on), shop owner (an artist or studio with an approved shop) and admin. Admins review works, applications, reports and reviews, and curate shows.

## Stack

Next.js 16 (App Router, React 19, React Compiler), TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion, Better Auth (email and Google), MongoDB.

## How it fits together

- **Auth.** Better Auth runs inside this app and stores sessions in MongoDB. The browser exchanges its session for a 15-minute JWT that the API verifies with this app's public keys (`/api/auth/jwks`). Closing an account runs Better Auth's `deleteUser`, whose `beforeDelete` hook asks the API to erase the person's data first, using a secret only the two servers know.
- **Data fetching.** Public pages are server-rendered and revalidated every 60 seconds. Signed-in data is fetched in the browser with the JWT.
- **Live updates.** After sign-in the browser opens one Ably connection (`@ably/pubsub-device`) with a short-lived token from the API that can only listen to the person's own channel. The API sends a small ping when a message, read receipt or notification is for them, and the page fetches the change through the normal API, so new messages, the unread badge and the bell update in under a second. Polling stays as a fallback: an open thread checks every 4 seconds while active (easing to 10 and 20 when quiet, and 20 or more while the live connection is up), the inbox every 15 and the badge every 30, only while the tab is visible.
- **Images.** Sample artworks are public-domain and CC0 images served from GitHub Pages in two sizes, chosen by a custom `next/image` loader. Uploads go to imgbb. *Production path:* one object store with an image CDN for both. Every sample image is credited on the Image credits page.
- **Rubai's knowledge** of the site lives in the API (`src/module/rubai/knowledge.ts`). When a feature changes, update it along with the About, Terms and Contact pages.

## Project structure

```
src/app/                  routes (feed, artists, people, listings, shows, messages, rubai, dashboard/{user,seller,admin}, ...)
src/components/<area>/    community, messages, art (viewer and inspector), show, dashboard, home, layout, rubai, ui
src/lib/                  auth, API helpers, shared types and small stores (live follow state, unread messages)
scripts/                  create-demo-users.ts
```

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
