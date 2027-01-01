# JPMP-IDX-01 · MLS loader · Report

**Date:** 31 Dec 2026 · **Branch:** `session/idx-01-loader` · **Recommendation:** GO for merge. Loading stays off until the owner switches it on.

## Authority

Owner instructions of 30 and 31 Dec 2026: connect the IDX with the same structure as the earlier loader (a separate
loader in Vercel that holds the MLS key, review everything, then select what goes live, with Miriam Papagno as the
contact). These supersede the CS-05 authorization line "no IDX integrations or new infrastructure".

## What was built

- `idx/`: property database schema, Bridge reader, count and load jobs, tests and a one-paste Neon setup file.
- Load rule: homes for sale in zip 33176, Pinecrest and Palmetto Bay; Active and Coming Soon; Residential only;
  limit 250; every 33176 home first, then the newest.
- Vercel project `papagno-idx-sync` created (sign-in protected, empty until this branch is merged and connected).

## What was not built

- The review and selection screen, and any listing on the website. Next session.
- No database exists yet and no key is entered. Both are the owner's steps.
- The photo-labelling job is not scheduled (needs MLS permission for this site).
- Tests of the shared engine that were tied to another site's places and a second market were not carried over.

## Checks

| Check | Result |
|---|---|
| `npm test` in `idx/` (throwaway Postgres 16, invented listings) | 37 of 37 pass |
| Setup file builds an empty database in one step and refuses a second run | Pass |
| Private MLS fields are never requested, stored or logged | Pass |
| Loader does not contact Bridge while loading is off | Pass |
| Nothing is visible to the website until display is switched on | Pass |
| Website `tsc`, `vitest`, `build` unchanged | See pull request |

Not tested: the real Bridge feed. The first real check is the count job, which stores no listing.

## Decisions

- IDX-01: one feed (Miami, Miriam Papagno's Bridge access). No second feed.
- IDX-02: the licence agreement is recorded by the owner in the command that switches loading on; none is assumed.
- IDX-03: permissions start closed: no closed homes, no assistant access to listing facts, no curated groups, until
  the MLS's answer for this site is on file.
- IDX-04: property IDs use the prefix `PT-P-`.
