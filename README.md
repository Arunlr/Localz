<div align="center">
  <img src="docs/localz-banner.jpg" alt="LOCALZ — AI-Powered Local Review Verification Platform" width="100%" />

  <h1>LOCALZ</h1>
  <p><strong>AI-Powered Local Review Verification Platform</strong></p>
  <p>
    Discover trustworthy hotels, gyms, PGs/hostels, restaurants, schools, and neighborhoods through AI-assisted review moderation, explainable contributor trust scores, and centralized verification.
  </p>
  <p>
    <strong>Live Demo:</strong> <a href="https://localz-taupe.vercel.app">https://localz-taupe.vercel.app</a>
  </p>
</div>

---

## Key Features

- **Real Authentication & Role-Based Access Control:** Supabase Auth with protected user routes (`ProtectedRoute`) and admin-only moderation routes (`AdminRoute`).
- **AI & Heuristic Review Verification:** Server-side Gemini risk assessment (when `GEMINI_API_KEY` is configured in Supabase Secrets) paired with a deterministic heuristic analyzer for spam links, repetitive wording, extreme generic templates, and Jaccard near-duplicate detection.
- **Explainable Contributor Trust Score:** Transparent `0–100` score computed from moderation outcomes (approved submissions, consistency bonus, flagged/rejected penalties).
- **Nearby Places & Community Reviews:** Geolocation discovery, category & dietary filters, Haversine distance sorting, EXIF/GPS photo metadata checks, and live review history.
- **Centralized Admin Moderation Panel:** Live metrics, flagged/pending review queue, Approve/Flag/Reject controls, and user management.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, React Router 7, Tailwind CSS 4, Motion, Recharts, Sonner
- **Backend & Database:** Supabase Auth, Supabase Edge Functions (Hono on Deno), PostgreSQL (`Clgproject2622-main/supabase/migrations/`)
- **Hosting Config:** Vercel SPA rewrite configured in [`vercel.json`](./vercel.json)

## Local Setup

1. **Install dependencies**
   ```sh
   npm install
   ```

2. **Configure environment variables**
   ```sh
   cp .env.example .env.local
   ```
   Set `VITE_SUPABASE_PROJECT_ID` and `VITE_SUPABASE_ANON_KEY` in `.env.local`.

3. **Run development server**
   ```sh
   npm run dev
   ```
   Opens at `http://localhost:3000`.

4. **Typecheck, test, and build**
   ```sh
   npm run lint
   npm test
   npm run build
   ```

## Deploying to Vercel

Live production deployment: **https://localz-taupe.vercel.app**

This repository includes [`vercel.json`](./vercel.json) (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, and SPA fallback rewrites).
In Vercel project settings, set the environment variables:
- `VITE_SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_ANON_KEY`

## Supabase Backend Setup

1. **Apply SQL Migrations** (in **Supabase Dashboard → SQL Editor**, run in order):
   - `Clgproject2622-main/supabase/migrations/20260513000001_initial_schema.sql`
   - `Clgproject2622-main/supabase/migrations/20260513000002_seed_data.sql`
   - `Clgproject2622-main/supabase/migrations/20260513000003_ai_moderation_and_notifications.sql`
2. **Deploy Edge Function** (`Clgproject2622-main/supabase/functions/server/index.tsx`):
   - Deploy `make-server-5bf721dd` and optionally add `GEMINI_API_KEY` under **Edge Functions → Secrets**.
3. **Promote an Admin User:**
   - Sign up in the app, then set `role = 'admin'` in `public.profiles` / Supabase Auth `user_metadata`.
