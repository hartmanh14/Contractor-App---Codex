# Current Status

## Product

BuildBoss is a web app for owner-builders and DIY homeowners.

Current core areas already in the app:

- project setup
- AI project analysis
- budget planning
- subcontractor discovery and tracking
- contract review
- permits
- scheduling
- safety
- DIY project guidance

## Current Stack

- Frontend: Vite + React
- Backend: Express
- Deployment: Render
- AI providers: Anthropic and OpenAI support in the server

## Important Constraint

The app was previously seeded from `src/store/initialData.js`.

It now supports browser local persistence through `localStorage`, which means the cheapest version can remember in-progress work without adding a paid backend.

## Best Next Technical Upgrade

When ready for real user accounts and monetization, add:

1. Supabase auth
2. Supabase Postgres persistence
3. Stripe billing

