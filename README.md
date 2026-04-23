# BuildBoss

Owner-builder command center for tracking projects, subcontractors, permits, schedules, budgets, contracts, and DIY guidance.

Live app:
[https://contractor-app-h3x6.onrender.com](https://contractor-app-h3x6.onrender.com)

## Why This Repo Is A Good Cheap Starting Point

- web app first, which is the lowest-cost path to launch
- local browser persistence, so progress survives refreshes without a paid backend
- Render deployment already in place
- AI-assisted workflows already exist
- clear upgrade path to auth, cloud sync, and billing later

## Quick Start

```bash
npm install
npm run dev
```

Frontend runs through Vite and the API runs through the local Express server.

## Quick Resume

If you are coming back after time away:

```powershell
npm run resume
```

That prints the key notes in `docs/` so you can restart quickly.

## Project Structure

```text
src/
  features/       app features by area
  store/          shared app state and seed data
  components/     UI and layout pieces
  lib/            helpers and API clients
server/
  agents/         trade-specific AI analysis agents
  lib/            provider helpers
docs/             roadmap, next steps, monetization, session notes
scripts/          small workflow helpers
```

## Current Persistence Model

The app now saves working state to browser `localStorage`.

That means:

- you can build and test without paying for a database
- your in-progress work survives page refreshes
- `src/store/initialData.js` remains your seed data for first-run defaults

## Cheapest Serious Upgrade Path

When the product is ready for real accounts and monetization:

1. Add Supabase Auth
2. Add Supabase Postgres
3. Add Stripe for premium features

## Recommended Next Product Focus

1. Choose the single highest-value user
2. Make one workflow dramatically better than spreadsheets
3. Add onboarding and data backup
4. Monetize the premium layer, not the whole app

## Handy Commands

```bash
npm run dev
npm run build
npm run preview
npm run resume
```
