# JPMP-WEB-001 — James & Miriam Papagno, Real Estate & Lifestyle Advisory

Website for James & Miriam Papagno at Brown Harris Stevens. Governed by the Master Project Charter in `docs/charter/` (v1.0, amended by v1.1).

## Status

Session 01A (foundation) and 06B (Tools of the Trade™) are built; see `docs/sessions/SESSION-01A-06B-QA.md`. Addendum C stages A to C (design tokens, motion system, navigation, homepage) are built and awaiting a GO, REVISE or NO-GO decision; see `docs/sessions/STAGE-A-C-QA.md` and `docs/design/design-system.md`.

Deployments go to a Vercel project that requires sign-in. Nothing is public. The site sends `noindex` on every response and blocks all crawling until `SITE_INDEXABLE=true` is set in production, which happens only on explicit launch approval.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm test           # calculator and feed-separation tests
npm run typecheck
npm run build
```

Requires Node 20 or later.

## Layout

```
app/            routes (App Router)
components/     header, footer, calculator
lib/site.ts     names, contact details, navigation — values marked VERIFY need brokerage confirmation
lib/calculators pure, tested calculation functions and the four tool definitions
lib/idx/        one folder per listing feed plus a shared type; feeds are not connected
tests/          unit tests
docs/           charter, decision log, route registry, session reports
```

## Rules that hold in every session

- The South Florida and Florida Keys listing feeds are never merged. `tests/feed-separation.test.ts` fails the build if code in one feed folder references the other.
- No secrets in this repository. Values live in the hosting provider's settings; `.env.example` lists names only.
- No public deployment, live feed connection or new external resource without explicit approval.
- No fabricated listings, case results, testimonials, contact details or brokerage claims.
- Brokerage approval, fair housing, privacy, accessibility and MLS rules are mandatory.
- No Relume or Webflow.
