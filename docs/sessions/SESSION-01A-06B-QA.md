# Session 01A + 06B — QA report

**Date:** 8 December 2026
**Scope approved by James:** foundation plus the four Tools of the Trade™ calculators; code in a new private GitHub repository; no Vercel project.
**Recommendation: GO**, with the conditions at the end.

## Objectives

1. A working Next.js foundation that later sessions build on.
2. The four charter calculators, deterministic, transparent and adjustable.

## Delivered

| Item | Detail |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript strict mode |
| Design tokens | Baseline palette and type scale in `app/globals.css`; Cormorant Garamond and Jost, self-hosted |
| Header | Team name and brokerage name at equal size, seven-item navigation, persistent Let’s Talk, keyboard-usable mobile menu |
| Footer | Brokerage name beside contact details, Equal Housing statement, five legal links |
| Home | Foundation version: brand statement, three paths, disciplines, tools |
| Holding pages | Nine sections and five legal pages, each noindex, none with invented content |
| Tools hub | `/tools/` |
| Calculators | Home ownership cost, seller net proceeds, investment return, island ownership cost |
| Indexing lock | `noindex` header and meta on every page and a robots file that disallows everything, until `SITE_INDEXABLE=true` |
| Feed separation | `lib/idx/` with one folder per feed, a shared listing type, and a test that fails if one feed references the other |
| Governance | Charter v1.0 and v1.1, Session 00A baseline, decision log, route registry, this report |

## How each calculator works

| Tool | Result | Inputs |
| --- | --- | --- |
| Home ownership cost | Monthly and yearly cost: loan payment, property tax, insurance, dues, maintenance | 10 |
| Seller net proceeds | Net after compensation, Florida deed documentary stamp tax, title and closing, other costs and loan payoff | 8 |
| Investment return | Net operating income, cap rate, cash flow, cash-on-cash, debt service coverage, gross rent multiplier | 14 |
| Island ownership cost | Ordinary ownership plus boat or ferry, dockage, club dues, freight, caretaker, utilities, cart and storage | 17 |

- Every input is visible and editable; nothing is hidden or fetched.
- All arithmetic runs in the browser. Nothing a visitor types is sent or stored.
- Starting figures are labelled as examples, not quotes or market data.
- The interest rate is the visitor's own input. No rate is offered or implied, and each page states it is not a loan offer or rate quote.
- The deed stamp rate defaults to $0.70 per $100 and is charged per $100 or part of $100, as the Florida Department of Revenue describes; the Miami-Dade rate of $0.60 with a $0.45 surtax on non-single-family property is explained beside the field. Source: https://floridarevenue.com/taxes/taxesfees/pages/doc_stamp.aspx

## Tests

| Check | Result |
| --- | --- |
| Unit tests (`npm test`) | 25 of 25 pass |
| Standard amortization case ($300,000, 6%, 30 years = $1,798.65) | Pass |
| Department of Revenue worked example ($40,675 = $284.90 in stamps) | Pass |
| Zero-rate, all-cash, zero-price and empty-input edge cases | Pass, no division errors |
| Feed-separation test | Pass |
| Type check (`tsc --noEmit`) | Pass, no errors |
| Production build | Pass, 24 static routes |
| Rendered check, desktop 1280 and mobile 390 | Home and two calculators reviewed; live recalculation confirmed |
| `noindex` header and robots disallow | Confirmed on the running build |
| Unknown URL | Returns 404 with the not-found page |

## Not tested

- A full accessibility audit with assistive technology. Structure, labels, focus styles, contrast of text tokens and touch-target sizes were built to WCAG 2.2 AA, but only checked by inspection.
- Core Web Vitals on a hosted environment. There is no deployment.
- Browsers other than Chrome.

## Constraint check

| Instruction | Result |
| --- | --- |
| No public deployment | Kept |
| No live feed or API connection | Kept |
| No secrets in code | Kept; `.env.example` holds names only |
| No Relume or Webflow | Kept |
| No unrelated repositories modified | Kept |
| No fabricated listings, results, testimonials or claims | Kept |
| New private GitHub repository | **Not done.** This session cannot create a repository; James creates it and the code is pushed after. |

## Open issues

1. The GitHub repository does not exist yet, so the code is delivered as an archive.
2. Contact details in `lib/site.ts` are James's BHS phone and email from earlier work. Miriam's details and the exact licensed brokerage name are to be verified (D-20, D-03).
3. The header treats "James & Miriam Papagno" as a team name and sets it no larger than the brokerage name. BHS confirms the wording (D-03).
4. The palette and type are the baseline proposal, not an approved design (D-01, D-02).
5. "Mortgage lending" appears in the disciplines list as the charter has it. How lending experience is described is open (D-16).
6. Legal pages carry no policy text until BHS supplies it.
7. Calculator example figures are placeholders chosen for round numbers. James & Miriam should replace them with figures they are comfortable showing.

## Conditions on GO

- James creates the empty private repository `james-miriam-real-estate` and the code is pushed to it as a pull request for review.
- Issues 2, 3 and 7 are settled before anyone outside the team sees a preview.
