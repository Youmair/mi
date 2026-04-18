# Architecture notes

## Pricing engine

The engine lives in `src/lib/pricing/` and is pure — given a `QuoteSpec` and a
`PricingConfig`, it returns a `PricingBreakdown` with both rolled-up totals and
a `lines[]` array the UI renders verbatim.

### Computation order (mirrored in unit tests)

1. **Base unit price** — power law `baseA * q^(-exponentB)`, clamped at
   `minUnitPrice`. Guarantees the unit price is monotonically non-increasing
   with quantity, with a floor.
2. **Coverage factor** — multiplier from `coverageFactor[coverage]` (types
   that don't support coverage skip this).
3. **Size factor** — `(L / L0) ^ sizeExponent`, where `L` is the **longest
   dimension**. `L0` defaults to 3".
4. **Fixed per-unit fees** — colour tier add, backing fee, border fee, and any
   fixed-amount add-ons (e.g. button loop).
5. **Multiplier add-ons** — compounded in the order they appear in
   `spec.addons` (metallic, reflective, etc.).
6. **Round to cents** — `unitPrice = round2(unit)`.
7. **Subtotal** — `unitPrice * qty + setupFee`.
8. **Turnaround discount** — applied to the post-setup subtotal. `total =
   subtotal - discount`.

This ordering is the documented contract; tests in `engine.test.ts` assert each
branch.

### Setup fees

Additive:

- `setupFee.base` (default 0)
- small-order surcharge when `qty < quantityThreshold`
- shape-specific surcharge from `shapeSurcharges`
- mould fee when `types[type].requiresMould === true`

Every component is surfaced in `breakdown.lines` so UI can render them.

## Config strategy

- The canonical `PricingConfig` is seeded as version 1 in `QuoteConfig` with
  `active=true`.
- The engine reads the shape defined in `src/lib/pricing/types.ts`, so an
  admin-edited JSON blob is type-checked at parse time by importers.
- Versioning: new configs are written with a bumped `version` and `active=true`;
  the previous config is flipped to `active=false`. Rollback = flip flags.
- Tile/marketing prices use `fromUnitPrice(type)` which takes a baseline
  quantity (100) + 3" square so the landing page updates whenever config changes.

## Adapters

- **Storage** (`src/lib/storage.ts`) — `STORAGE_DRIVER=local` writes into
  `public/uploads`; `STORAGE_DRIVER=s3` switches to the S3 adapter (wire with
  AWS SDK in production).
- **Email** (`src/lib/email.ts`) — Resend if `RESEND_API_KEY`, SMTP placeholder
  otherwise; dev default logs to stdout.
- **Image generation** (`src/lib/ai/concept.ts`) — deterministic SVG
  placeholder from `prompt` hash for dev; swap in a provider when
  `IMAGE_API_KEY` is set.
- **FAQ retrieval** (`src/lib/ai/faq.ts`) — keyword / BM25-lite scoring for
  dev; with `LLM_API_KEY`, matches are summarised by the provider. Always
  returns citations.

## Data model

Prisma + Postgres. Key tables:

- `PatchType` — catalog of types with capability flags
- `QuoteConfig` — versioned pricing JSON
- `Inquiry` — submitted quote + pricing snapshot
- `Cart` / `CartItem` — server-backed cart (also mirrored client-side via
  Zustand for optimistic UX)
- `Review`, `FAQ`, `BlogPost` — marketing content

## State

- **Wizard state** lives in a Zustand store with `persist` → localStorage,
  so refresh doesn't nuke in-progress quotes.
- **Cart** is persisted client-side for anonymous sessions. Server `Cart` /
  `CartItem` tables are available for authenticated flows.

## Known slice boundaries

This is the first vertical slice. Explicitly deferred:

- Server-side cart sync (schema exists, route handlers are the next step)
- Stripe checkout behind `STRIPE_ENABLED`
- Admin pricing-config editor (read-only surface exists)
- Full shadcn/ui component adoption (minimal custom components used instead)
- Real image / LLM adapters (interfaces in place)
