# JIGNASA EXPERIA

**Beyond Destinations. Into Experiences.**
The public website and **Experia Content Studio** (admin CMS) for JIGNASA EXPERIA, the experiential cultural tourism initiative of JIGNASA Artverse.

| | |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| CMS | Payload CMS 3 — runs inside the same Next.js app at `/admin` |
| Database | SQLite for local development · PostgreSQL for production (picked automatically from `DATABASE_URL`) |
| Styling / motion | Tailwind CSS 4 with Experia design tokens · Motion (Framer Motion) · Lenis smooth scroll |
| Fonts | Bricolage Grotesque (display) + Instrument Serif (italic accents) + Manrope (UI), self-hosted via `next/font` |

**Palette — “Kalamkari Dusk”** (tokens in `src/app/(frontend)/styles.css`): oxblood `#7A1C2E`, night madder `#4A0F1C`, turmeric `#F2A93B`, temple gold `#C99A4B`, terracotta `#D9572F`, peacock green `#1F8A7A`, handmade paper `#FBF4E8`, kohl `#1E1714`.

**Motion** — page-transition curtain, word-by-word headline reveals, parallax and clip-reveal images, Ken Burns hero, pinned horizontal “Experia Way” on desktop, scrolling photo ribbon, scroll-progress line, “View” cursor on cards, hide-on-scroll header. Everything respects *reduced motion*; above-the-fold animation is CSS-only so nothing waits for JavaScript.

---

## 1. Run it locally

Requirements: **Node.js 22 or 24**, npm.

```bash
npm install
cp .env.example .env          # then set PAYLOAD_SECRET to a long random string
npm run seed                  # creates the database, launch content and the first admin
npm run seed:photos           # swaps placeholder artwork for licensed photos from Wikimedia Commons
npm run seed:experience-photos  # richer card, activity and gallery photos for each experience
npm run dev                   # http://localhost:3000  ·  Studio: http://localhost:3000/admin
```

`npm run seed` creates the first administrator. If `SEED_ADMIN_PASSWORD` is not set, a password is generated and written to **`.seed-credentials.local`** (git-ignored). Sign in, change the password under *Account*, then delete that file.

Reseed from scratch (keeps users): `SEED_FORCE=1 npm run seed`.

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run seed` | Seed launch content |
| `npm run seed:photos` | Replace placeholder artwork with credited Wikimedia Commons photos (re-runnable; skips images already replaced) |
| `npm run seed:experience-photos` | Add card, activity and gallery photos to the launch experiences, and the energetic “Hello, Experia” photos on the homepage |
| `npm run seed:grade` | Apply the Experia colour grade (warmth, colour, gentle contrast) to imported stand-in photos not yet graded — never touches photos the team uploads |
| `npm run typecheck` | TypeScript check |
| `npm run generate:types` | Regenerate `src/payload-types.ts` after changing a schema |
| `npm run generate:importmap` | Regenerate the admin import map after adding admin components |

---

## 2. Deploy

Any Node host that runs a persistent Next.js server works (Railway, Render, Fly.io, a VPS, or Vercel with Postgres + cloud storage).

1. **Database** — create a PostgreSQL database and set `DATABASE_URL=postgres://…`. The Postgres adapter is selected automatically.
   Create and run migrations once from your machine against that database:
   ```bash
   npx payload migrate:create initial
   npx payload migrate
   ```
2. **Environment** — set `PAYLOAD_SECRET` (required in production), `NEXT_PUBLIC_SITE_URL=https://your-domain` (canonical URLs, sitemap, Open Graph).
3. **Media storage** — uploads are written to `./media` by default. On hosts with an ephemeral filesystem (Vercel, most containers) add a storage adapter, e.g. `@payloadcms/storage-s3` (S3, Cloudflare R2, DigitalOcean Spaces) in `src/payload.config.ts`.
4. `npm run build && npm start`, then run `npm run seed` once against the production database (or create content by hand).

**Enquiry emails** — enquiries are always stored in the Studio (*Enquiries*). To also email them, add a Payload email adapter (e.g. `@payloadcms/email-nodemailer` with your SMTP details) and send to *Site settings → Enquiry notification email* in `src/actions/enquiry.ts`.

---

## 3. Using the Content Studio (`/admin`)

**Publishing workflow:** Create → Edit → **Save draft** → **Preview** → **Publish**. Visitors only ever see published content. Every save keeps a version you can compare and restore (*Versions* tab). Deleted experiences and destinations go to *Trash* and can be restored.

| I want to… | Go to |
|---|---|
| Add or edit an experience (8 tabs: basics, story & activities, media, packages & pricing, logistics, booking links, policies & FAQs, SEO) | Content → Experiences |
| Change a price or a booking link | The experience → *4 · Packages & pricing* (each package has its own booking URL). *6 · Booking links* shows which Book buttons are live |
| Pause bookings | *6 · Booking links* → “Temporarily disable all bookings”, or set a package to *Paused* |
| Feature on the homepage | Pages → Homepage → *Featured* (hand-pick), or tick *Feature on homepage* on the experience |
| Add a destination | Content → Destinations — published destinations appear in the carousel automatically |
| Edit homepage / Our Story copy, reorder or hide sections | Pages → Homepage / Our Story (*Section order & visibility*) |
| Edit the five-step Experia Way | Settings → Site settings → *Experia Way* (shared by Home and Our Story) |
| Interest tiles & mood prompts | Taxonomy → Curiosity moods |
| FAQs | FAQ → FAQs / FAQ topics |
| Guests, partners, press, gallery, practitioners | Our Story → (each collection). Sections stay hidden until they have visible records |
| Phone numbers, email, footer, legal pages | Settings → Site settings (administrators only) |
| Add a team member | Settings → Studio users |

Headline tip: wrap a word in `*asterisks*` to give it the hand-drawn marigold underline, e.g. `What are you in the *mood* for?`.

**Roles**

- **Administrator** — everything, including settings, users and deleting.
- **Editor** — create and edit content, save drafts and preview. Publishing/unpublishing only if an administrator ticks *Editor can publish* on their account.

**Dashboard** shows totals, drafts, unpublished changes, missing booking links, new enquiries and remaining placeholder images.

---

## 4. How it fits together

```
src/
  app/(frontend)/        public site — Home, Experiences, Destinations, Our Story, FAQ, detail & legal pages
  app/(payload)/         Payload admin + REST/GraphQL API (generated)
  collections/           content schemas — Experiences, Destinations, Media, Moods, Categories, FAQs, Our Story records, Enquiries, Users
  globals/               Homepage, Our Story, Page headings, Site settings
  components/            site/, home/, destinations/, experiences/, experience/, faq/, admin/
  lib/payload.ts         all data access (published-only unless an authenticated preview is active)
  actions/enquiry.ts     validated, rate-limited enquiry server action
  seed/                  launch content + placeholder artwork generator
```

- **One record, many views.** An experience is stored once; the homepage carousel, catalogue, destination explorer and detail page all read the same record.
- **Freshness.** Pages are statically generated for speed; any content change in the Studio revalidates the site immediately.
- **Booking.** The *Book Experience* button links to the selected package’s external URL (e.g. Razorpay). If there is no valid `https://` link, or bookings are paused, the button is disabled and visitors are offered *Contact Experia*. The site never claims a booking or payment is confirmed.
- **Security.** Public reads are restricted to published content; enquiries and drafts need a signed-in user; booking/map/social links accept only `http(s)`; preview mode requires a Studio session; login attempts are rate-limited and the enquiry form has validation, a honeypot and per-IP rate limiting.
- **Accessibility.** Semantic landmarks, skip link, keyboard-operable carousels/tabs/accordions, visible focus, reduced-motion support, alt text required on every upload.
- **SEO.** Per-page metadata, dynamic experience metadata, Open Graph images, `sitemap.xml`, `robots.txt`, canonical URLs and JSON-LD (TouristTrip, FAQPage).

---

## 5. Content status at handover

| Item | Status |
|---|---|
| Kondapalli toy craft experience | Fully populated from the brief (packages, schedule, languages, ages, meeting point, cancellation policy, FAQs) |
| Pedana Kalamkari, Vijayawada City Trail | Populated with the confirmed facts in the brief (durations, prices, group sizes, schedule, inclusions, meeting point/stops). The full source documents were not supplied — add inclusions, restrictions and cancellation terms from them |
| Booking URLs | **None supplied** — every Book button currently shows *Contact Experia*. Add links per package |
| Photography | Real photographs of the crafts and places (Kuchipudi, Kalamkari, Kondapalli toys, Undavalli caves, Tirumala, Vizag…) from **Wikimedia Commons**, used under their Creative Commons / public-domain licences with credits on **/credits**. They are *stand-ins*: not taken at Experia experiences, so they stay flagged (“Stand-in image”) and counted on the dashboard until replaced with Experia’s own photography |
| Distinguished guests, partners, press, journey gallery, practitioner profiles | **Empty by design** — nothing was invented. Sections appear once verified records are added |
| Tirupati and Visakhapatnam experiences | None yet; their destination pages invite private enquiries |
| Legal pages | Drafts, shown with a “awaiting review” notice until *Legal pages reviewed* is ticked in Site settings |
