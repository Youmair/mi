# PatchForge — custom patches quoting app

Vertical slice of a production-ready custom-patches ecommerce quoter built with
Next.js (App Router), TypeScript, Tailwind, Prisma, Postgres, Zustand, Zod, and
Vitest. See `docs/architecture.md` for engine / adapter details.

## What's in this slice

- `/` landing — hero, patch-type grid with live "from $X" pricing, size guide,
  backing guide, options, reviews, FAQ + AI assistant, blog preview
- `/patches/[type]` patch-type detail pages (SSG)
- `/quote/[type]` 11-step wizard with live order summary + localStorage persistence
- `/cart` cart with per-line pricing breakdown
- `/admin` password-gated dashboard (inquiries + active pricing config view)
- `/ai` AI concept generator (deterministic SVG placeholder; provider-ready)
- API: `/api/inquiries`, `/api/uploads`, `/api/ai/concept`, `/api/ai/faq`,
  `/api/admin/login`
- Pricing engine (`src/lib/pricing/`) with power-law model + Vitest tests
- Prisma schema, seed script (10 types, 20 FAQs, 12 reviews, 6 posts, v1 config)
- Playwright happy-path spec

Explicitly deferred to next slice: server cart sync, Stripe checkout, admin
pricing-editor form, real image/LLM adapters, shadcn/ui full adoption.

## Quickstart

```bash
# 1. install
npm install

# 2. configure env
cp .env.example .env
# edit DATABASE_URL to point at a local Postgres

# 3. database
npx prisma migrate dev --name init
npm run db:seed

# 4. dev server
npm run dev
# open http://localhost:3000
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Run built app |
| `npm test` | Vitest unit tests (pricing engine) |
| `npm run test:e2e` | Playwright end-to-end (requires dev server / webServer block handles it) |
| `npm run db:migrate` | Prisma migrate (dev) |
| `npm run db:seed` | Seed catalog, reviews, FAQs, posts, default pricing config |
| `npm run db:reset` | **Destructive** — reset + re-migrate + re-seed |

## Environment variables

Everything is optional except `DATABASE_URL` and `ADMIN_PASSWORD`. See
`.env.example` for the full list. Adapters degrade gracefully:

- `STORAGE_DRIVER=local` (default) writes to `public/uploads`. Set `=s3` plus
  `S3_*` vars to use the S3 adapter.
- `RESEND_API_KEY` → Resend emails. Otherwise emails are logged to stdout.
- `IMAGE_API_KEY` → real concept generation. Otherwise a deterministic SVG
  placeholder is returned.
- `LLM_API_KEY` → summarises top FAQ matches. Otherwise we return the top
  BM25-lite matches verbatim with citations.
- `STRIPE_ENABLED=true` + `STRIPE_SECRET_KEY` → checkout behind a flag.

## Pricing model (summary)

Unit price = base power law × coverage factor × size factor, plus per-unit fees
(colour tier, backing, border, fixed add-ons), then multiplier add-ons applied
in order, rounded to cents. Subtotal = unit × qty + setup fee. Turnaround
discount applied to subtotal. Every intermediate value is surfaced in the
`breakdown.lines` array for the UI.

Detailed ordering + test coverage in `docs/architecture.md`.

## Layout

```
prisma/           schema.prisma, seed.ts
src/
  app/            routes (landing, patches, quote, cart, admin, ai, api/*)
  components/     Header, Footer, Stepper, OrderSummary, FAQAccordion, AskAI, ui/*
  lib/
    pricing/      engine.ts, config.ts, types.ts, engine.test.ts
    ai/           concept.ts, faq.ts (retrieval)
    db.ts, email.ts, storage.ts, patchTypes.ts, cn.ts
  store/          wizard.ts, cart.ts (Zustand + persist)
tests/e2e/        wizard.spec.ts
docs/             architecture.md
```

## One-click Netlify deploy

1. Push this repo to your own **public** GitHub account (Netlify can't reach
   private sandbox remotes).
2. Create a free Postgres at https://neon.tech — copy the connection string.
3. Visit:
   `https://app.netlify.com/start/deploy?repository=https://github.com/<you>/<repo>`
4. In the Netlify UI, add environment variables:
   - `DATABASE_URL` = your Neon connection string (append `&sslmode=require`)
   - `ADMIN_PASSWORD` = anything
5. Deploy. On first successful build, run the seed once locally against the
   same `DATABASE_URL` (`npm run db:push && npm run db:seed`) — Netlify won't
   run the seed automatically.

Note: file uploads on Netlify need S3 (set `STORAGE_DRIVER=s3` + `S3_*` vars);
the local filesystem adapter won't persist on Netlify Functions.

## Deployment notes

- Production build targets Node runtime (uploads API uses `fs/promises`).
- Configure a managed Postgres (Neon, Supabase, RDS) and set `DATABASE_URL`.
- For S3 uploads, set `STORAGE_DRIVER=s3` and the `S3_*` variables and wire
  the AWS SDK in `src/lib/storage.ts` (`S3Adapter.put`).
- The admin cookie is signed only by its secret value — for production, put
  this behind real auth (NextAuth/Clerk/OIDC) and use a rotating secret.
