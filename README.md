# EasyTravels

Private van hire with a driver in Sri Lanka. Visitors search a route, compare vans, see an itemised price and book in three steps, in English or Sinhala. Built with React, TypeScript and Supabase.

## UI Walkthrough

[![EasyTravels UI walkthrough preview](docs/ui-walkthrough-preview.gif)](docs/ui-walkthrough.mp4)

**[Watch the full detailed UI walkthrough video (1280×720 MP4, 1m 38s, 5.1 MB)](docs/ui-walkthrough.mp4)** · [Poster image](docs/ui-walkthrough-poster.jpg)

What the video covers:

1. **Hero & Smart Trip Search** — Trip mode tabs (*Airport transfer*, *Point to point*, *Daily hire*, *Multi-day tour*), place picker autocomplete (*Kandy*), passenger stepper and instant quote jump.
2. **Fleet Showcase, Filters & Compare** — Trip-filtered vans, category pills (*Foreign*, *VIP*, *All*), and side-by-side comparison bar/modal.
3. **Multi-Currency & Bilingual UI** — Switching live between `LKR` / `USD` and English (`EN`) / Sinhala (`සිං`).
4. **Popular Routes, Chauffeurs, Reviews & FAQ** — Curated Sri Lanka routes, 3-step flow, value pillars, chauffeur profiles, sample reviews, FAQ accordion, contact section and footer.
5. **Vehicle Gallery, Route Map & Step 1** — Pre-filled booking from a popular route, live OpenStreetMap + OSRM driving route (*101.3 km, 1 h 59 min*), and flight number input (`UL 504`).
6. **Extras, Live Pricing & Confirmation** — Adding *Meet & greet* and *Child seat* with live total updates (`LKR 15,163`), filling guest details, signing in via Demo customer, and receiving the booking reference (`ET-...`).
7. **My Bookings Dashboard** — Customer view of submitted trips and status details.
8. **Admin Console** — Signing in as Demo admin, KPI cards, confirming a booking in the queue, plus *Fleet and pricing*, *Settings*, and *Inquiries* tabs.

## Features

- Trip search with place suggestions, a route map and road distance
- Itemised quotes in LKR, with USD, EUR and GBP as a guide
- Three-step booking with extras, a printable receipt and a WhatsApp message
- My bookings: status, driver details and cancellation
- Admin: bookings, driver assignment, fleet and pricing, inquiries, site settings
- Demo mode that runs entirely in the browser when Supabase is not set up

## Run locally

```bash
npm install
npm run dev
```

Without Supabase keys the app starts in **demo mode**. Data stays in `localStorage`, and the sign-in dialog offers a demo customer and a demo admin.

Other scripts: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run preview`.

## Connect Supabase

1. Copy `.env.example` to `.env` and fill in your project URL and anon key. Never commit `.env`.
2. Run the files in `supabase/migrations` in order, then `supabase/seed.sql` for the sample fleet.
3. In Authentication, set the site URL so confirmation and password-reset links return to the app.
4. Sign up in the app, then make yourself an admin in the SQL editor:

```sql
UPDATE public.profiles SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'you@example.com');
```

The database sets the price, reference and status of every booking. Its rules in `price_booking()` mirror `src/lib/pricing.ts`, so change both together.

## Before going live

- Set the WhatsApp number, phone, email, rates and prices in Admin, Settings.
- Replace the sample chauffeurs and reviews in `src/data/people.ts`.
- Replace the stock vehicle photos, and check the vehicle details and rates.
- Have the legal pages (`src/data/legal.ts`) and Sinhala copy (`src/i18n/messages.ts`) reviewed.
- Move place search and routing to a hosted provider (`src/lib/geo.ts`). The public Nominatim and OSRM servers are for light use, and Nominatim does not allow autocomplete.
