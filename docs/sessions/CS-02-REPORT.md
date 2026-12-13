# CS-02 report: Why Buy With Us

13 December 2026. Branch `session/cs-02-buy`, on top of the merged CS-01 work.

**Recommendation: GO for review, with conditions.** `/buy/` meets the CS-02 acceptance list on
a local production build. The copy is still "proposed for approval", and the page is not ready
for public launch: see Outstanding dependencies.

## 1. Baseline

- James instructed "merge #1 and #5". Both merged: #1 into `main` (merge `0191c4b`), #5 into
  its base branch (merge `050b9d2`). Rollback baseline for CS-02 is `050b9d2`.
- `main` holds the foundation only. Pull requests #2, #3 and #4 are open.
- Scope: `/buy/` and the shared content contracts it needs. No other route changed.

## 2. The ten sections

| # | Section | Component | New or reused |
| --- | --- | --- | --- |
| 01 | Hero and consultation pathway | `EditorialHero` | Reused, now with a breadcrumb |
| 02 | Six 360° disciplines | `DisciplineExplorer` | New |
| 03 | Property-type discovery | `PropertyTypes` | New |
| 04 | Through the Eyes of Capital | `CapitalView` | New, links to three existing calculators |
| 05 | Five-stage buying process | `ProcessTimeline` | New |
| 06 | Geographic discovery | `GeographicGateway` | Reused |
| 07 | Your Next Move | `NextMoveBand` | New |
| 08 | Picks and Walk With Us | `CloserLookBand` | New |
| 09 | Buyer FAQs | `FaqList` | New |
| 10 | Personal consultation | `PersonalConsultation` | Reused |

New components are in `components/advisory/index.tsx` and are written to serve the Sell page too.

## 3. Sanity

Not connected. `advisoryPage` is extended to the CS-02 contract. `content/buy.ts` is the
temporary local source, with the stable ID `advisory-buy`. See `docs/content/sanity-migration.md`.

## 4. Base44

Buyer context saved in the existing app as `src/lib/buyer-context.js` (mode `buyer`, page
`advisory-buy`). **Pending:** it is not connected to any route, not published and not tested as
an endpoint. It is flagged `approved: false` because the copy is still in review. The six
tests in SANITY-BASE44.md have not been run.

## 5. SEO and AEO

- Title: Buy a Home in South Florida & the Keys | James & Miriam Papagno (63 characters). Description: 139 characters. Both differ from the homepage.
- One H1. Headings run H1, H2, H3 with no skipped level.
- Canonical `/buy/`. Robots `noindex, nofollow` on the page and `noindex, nofollow` in the response header.
- Eight buyer questions with visible, server-rendered answers. Each has an anchor (`#faq-…`).
- All required places are named and linked to their existing guides: Miami, South Miami,
  Pinecrest, Fort Lauderdale, the Florida Keys, Sanibel Island, Captiva Island, North Captiva
  Island and Useppa Island. No new geographic page or property inventory was created.
- Structured data: WebPage, BreadcrumbList. No FAQ markup, office, rating or review.
- 41 internal links on the page, all returning 200. Broken: 0.
- No ranking or rich-result outcome is promised.

## 6. Accessibility and performance (local production build, headless Chrome)

- axe-core, WCAG 2.0 to 2.2 A and AA plus best practice: 0 violations at 1440, 768 and 390 px.
- No horizontal overflow and no console errors at the three widths.
- Keyboard: arrow keys move between disciplines. Reduced motion: 0 hidden elements.
- JavaScript off: one H1, all six disciplines, all eight answers and all four islands present.
- Lab LCP 148 ms and layout shift 0.006 on mobile; 172 ms and 0.001 on desktop.
  Lab figures on a local machine are not field Core Web Vitals. INP was not measured.
- Transfer 339 KB, of which JavaScript 153 KB.

Not checked: the hosted preview itself, screen readers, real devices, browsers other than
Chrome, and field Core Web Vitals.

## 7. Regression

- 62 unit tests pass (9 new). Type check and production build pass. The project has no lint script.
- 14 existing pages checked on mobile: all return 200 with one H1.
- 13 of them have 0 axe violations. The homepage showed one colour-contrast flag on a hero button
  when scanned 0.5 s after load, during its entrance animation. Scanned after the animation, it
  has 0 violations, as in CS-01.
- The home ownership calculator still computes a result.
- South Florida, Florida Keys and Gulf Coast Islands property pages are unchanged and separate.

## 8. Media requirements

Five marked placeholders on `/buy/`: hero (authentic waterfront or estate image), property types
(editorial image), and one per region (three). The couple portrait appears in the consultation
section and is held out of the repository while it is public.

## 9. Outstanding dependencies

1. Approval of the CS-02 copy.
2. Brown Harris Stevens review of the representation and compensation answer and of service scope.
3. Approved photography.
4. Approved picks and films, and their destination pages.
5. Sanity project.
6. Base44 buyer mode: approval, connection and testing.
7. The GitHub repository is public.
8. No production domain, so canonical URLs are relative.
9. Pull requests #2, #3, #4 and this one are unmerged.
