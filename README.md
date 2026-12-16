# LOCALZ — AI-Powered Local Review Verification Platform

LOCALZ helps users discover verified local places (hotels, gyms, PGs/hostels, restaurants, schools, and neighborhoods) using AI-assisted review risk assessment, explainable contributor trust scores, and centralized moderation.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, React Router 7, Tailwind CSS 4, Motion, Recharts, Sonner
- **Backend / Auth / Database:** Supabase Auth, Supabase Edge Functions (Hono on Deno), PostgreSQL (migrations in `Clgproject2622-main/supabase/migrations/`)
- **AI Moderation:** Server-side Gemini API integration (when `GEMINI_API_KEY` is set in Supabase Edge Function secrets) with deterministic rule-based heuristic fallback (`Clgproject2622-main/src/app/utils/reviewModeration.ts`)

## Local Setup

1. **Install dependencies**
   ```sh
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` (gitignored) and set your Supabase project credentials:
   ```sh
   cp .env.example .env.local
   ```
   Set:
   - `VITE_SUPABASE_PROJECT_ID`
   - `VITE_SUPABASE_ANON_KEY`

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

## Supabase Backend Setup (Dashboard / CLI)

1. **Apply SQL Migrations** (in Supabase Dashboard -> SQL Editor, run in order):
   - `Clgproject2622-main/supabase/migrations/20260513000001_initial_schema.sql`
   - `Clgproject2622-main/supabase/migrations/20260513000002_seed_data.sql`
   - `Clgproject2622-main/supabase/migrations/20260513000003_ai_moderation_and_notifications.sql`
2. **Deploy Updated Edge Function** (`Clgproject2622-main/supabase/functions/server/index.tsx`):
   - Deploy function `make-server-5bf721dd` to your Supabase project (`supabase functions deploy make-server-5bf721dd`).
   - Optionally set `GEMINI_API_KEY` in **Supabase Dashboard -> Edge Functions -> Secrets** to enable live Gemini AI risk assessment alongside the heuristic fallback.
3. **Create an Admin Account:**
   - Sign up via the app, then set `role = 'admin'` in `public.profiles` (SQL) or in Supabase Auth user metadata (`{"role": "admin"}`) and KV profile.
