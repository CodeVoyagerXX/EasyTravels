# EasyTravels

A vehicle hire web app. Visitors browse vehicles (including options with a driver), sign in, and book one with pickup and drop-off locations. Built with React, TypeScript and Supabase.

## Features

- Vehicle listing with passenger capacity, luggage capacity and features
- Sign-up and sign-in through an authentication modal
- Booking form with pickup and drop-off locations, plus a booking page per vehicle
- Fetch, create and cancel bookings for the signed-in user
- Database schema for vehicles, bookings and payments, with Row Level Security policies
- Toast notifications and a responsive layout

## Tech stack

- React, TypeScript and Vite
- Tailwind CSS
- Zustand for auth and booking state
- Supabase (Postgres and Auth) through supabase-js
- React Router, react-hot-toast and lucide-react

## Run locally

Create a `.env` file in the project root with your own Supabase values, and never commit it:

```text
VITE_SUPABASE_URL=your Supabase project URL
VITE_SUPABASE_ANON_KEY=your Supabase anon key
```

Apply the schema in `supabase/migrations` to your Supabase project, then:

```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run lint` and `npm run preview`.
