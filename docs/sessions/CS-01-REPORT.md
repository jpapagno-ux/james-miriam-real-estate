# CS-01 report: homepage content and architecture

13 December 2026. Branch `session/cs-01-homepage`, stacked on pull request #4.

**Recommendation: GO for review, with conditions.** The homepage meets every CS-01 acceptance
criterion on the protected preview. It is not ready for public launch: see Blockers.

## 1. What was built

Eight chapters, in order, from the approved copy (Document 2, Addendum I revision):

| # | Chapter | Component |
| --- | --- | --- |
| 01 | Experience Changes Your Perspective | `EditorialHero` |
| 02 | The 360° Perspective, Why Buy, Why Sell | `Perspective360`, `BuySellPathways` |
| 03 | What's Your Next Move? | `NextMovePreview` |
| 04 | Worth a Closer Look | `PropertyPicks`, `WalkWithUsPreview` |
| 05 | Find Your Place | `GeographicGateway` |
| 06 | The Islanders Home | `IslandersHomeFeature` |
| 07 | Perspectives | `PerspectivesPreview` |
| 08 | Let's Talk About What's Next | `PersonalConsultation` |

## 2. Component inventory

New, in `components/home/index.tsx`: the ten components above.
Reused unchanged: `Slot`, `CouplePhoto`, `AreaTag`, `Motion`, `Calculator`, `Property`,
`AreaProperties`, `PropertyMap`, `AskAdvisor`, `Holding`.
Changed: `Header` (new navigation, Places menu), `Footer` (secondary links).
No longer used by the homepage: `PlacesGallery` (kept for the Places pages).

## 3. The 360° Perspective selector

Six disciplines, each with a buyer and a seller explanation. The selector is two radio buttons
and CSS. It works with the keyboard, needs no JavaScript and no animation, and both
explanations are always in the page source. A browser without `:has()` shows both.

## 4. Navigation and route validation

- Top bar: Buy, Sell, Next Move, Properties, Places, Our Story, and Let's Talk.
- Places menu: The Islanders Home, then South Florida (5 places), the Florida Keys (6) and
  Florida's Gulf Coast Islands (4), each island named.
- All 39 internal links on the homepage return 200. Broken: 0.
- Route changes: `docs/routes/route-registry.md`.

## 5. SEO and AEO

- Title: James & Miriam Papagno | South Florida, Keys & Island Real Estate (65 characters).
- Description: 144 characters, as supplied.
- One H1. Headings run H1, H2, H3, H4 with no skipped level.
- Robots: `noindex, nofollow` on the page and in the response header. Preview stays unindexed.
- All four Gulf Coast islands are named in chapters 05 and 06, the Places menu and the metadata.
- Four direct answers are visible in chapters 02, 03 and 05. They are marked as proposed.
- Structured data: WebSite, two Person records, brokerage as Organization, places served.
- Canonical is `/`. It resolves against the preview address because no production origin is set.

## 6. Sanity

Not connected. Seventeen schema types are written. See `docs/content/sanity-migration.md`.

## 7. Cloudinary media requirements

No photography was sourced this session. The homepage has 11 marked placeholders:

| Slot | Ratio |
| --- | --- |
| Hero: South Florida waterfront at dusk, photograph or short film | Full screen |
| Why Buy: interior looking out to the water at dusk | Portrait |
| Why Sell: waterfront terrace of a home prepared for sale | Portrait |
| Jim's Pick, Miriam's Pick, Our Pick (3) | 4:5 |
| Walk With Us film | 16:9 |
| South Florida, Florida Keys, Gulf Coast Islands (3) | 3:2 |
| Islanders Home: Gulf Coast island from the air | Full width |
| Perspectives lead image | Portrait |

The couple photograph (two places) is held out of the repository while it is public.

## 8. Base44

Homepage context and geographic taxonomy are saved in the existing J&M Property Advisor app
(`src/lib/site-context.js`). Each island is its own entity. Not published, and no route uses it
yet, because the homepage has no chat.

## 9. Accessibility and performance (local production build, headless Chrome)

- axe-core, WCAG 2.0 to 2.2 A and AA plus best practice: 0 violations at 1440, 820 and 390 px.
- No horizontal overflow and no console errors at the three widths.
- Reduced motion: 0 hidden elements. JavaScript off: one H1, full copy present.
- Keyboard: Enter opens the Places menu, Tab enters it, Escape closes it.
- Transfer: 415 KB, of which JavaScript 157 KB.
- Mobile LCP 136 ms and layout shift 0.063 in the lab. Layout shift was 0.000 before
  CS-01; it is still under the 0.1 guideline.
- 53 unit tests pass. Type check and production build pass.
- Regression: Next Move, Gulf Coast Islands places and properties, a calculator and a property
  page all return 200 with 0 axe violations on mobile.

Not checked: the hosted preview itself, screen readers, real devices, browsers other than
Chrome, and field Core Web Vitals.

## 10. Blockers before public launch

1. The GitHub repository is public.
2. No approved photography or film.
3. No picks or Walk With Us films selected.
4. The four AEO answers need editorial review.
5. Brokerage name, contact details and disclosures are unverified with Brown Harris Stevens.
6. Sanity is not connected.
7. No production domain, so canonical URLs and share images are incomplete.
8. Newsletter sign-up and the contact form are not built.
9. Pull requests #1 to #5 are unmerged.
