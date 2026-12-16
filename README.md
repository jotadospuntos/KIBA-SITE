# KIBA website

Kingdom Impact Business Advisors' website, **https://kibadvisors.com** (go.kibadvisors.com 301s
here). Next.js 15 (App Router) + React 19 + Tailwind v4, deployed on Vercel.

**Read `CLAUDE.md` first.** It is the full guide: every route, the design system, the motion
requirements, GoHighLevel embeds, the forms' submit paths, `/admin` and the database. This file is
only a pointer.

## Develop

```
cp .env.example .env.local   # fill in what you need; never commit real values
npm install
npm run dev
```

## Build and deploy

```
npm run build
```

The build must pass before every push. Pushing to `main` deploys to production. Redirects and the
one remaining rewrite (`/v2`) live in `next.config.js`; `vercel.json` only holds the cleanup cron.

Database migrations (`npm run db:migrate`) run from your machine, before deploying anything that
adds tables.
