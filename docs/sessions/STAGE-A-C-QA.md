# Addendum C — Stages A to C: QA report

**Date:** 12 December 2026
**Scope (Addendum C, section 21):** audit, design tokens and motion system, global navigation, cinematic homepage, responsive layouts, preview deployment, performance and accessibility report, outstanding requirements.
**Recommendation: REVISE**, for two reasons outside the code: the repository is public, and no approved photography exists. The build itself passes every check below.

## Stage A — Audit: the site before this stage against the intended experience

| Area | Before | Addendum C asks for | Now |
| --- | --- | --- | --- |
| Navigation | Solid bar, plain links | Transparent over the hero, compact solid bar on scroll, photographic mega menu, clean mobile navigation | Built |
| Homepage | Four foundation blocks | Nine editorial sections | Built, sections 01 to 09 |
| Motion | None | Parallax, text and mask reveals, sticky storytelling, horizontal discovery; no scroll hijacking; reduced-motion support | Built with CSS and one observer |
| Photography | None | Cinematic, authentic photography | One supplied photograph in two crops; every other image is a marked placeholder |
| Design tokens | Colour and type only | Type, colour, spacing, grid, ratios, borders, buttons, motion, breakpoints | Built; see `docs/design/design-system.md` |
| Buyer and seller pages | Holding pages | Immersive advisory pages | Not in this stage (Stage D) |
| Property search and detail | Holding pages | Two branded IDX environments | Not in this stage (Stage E); no feed is licensed |
| Places and The Islanders Home | Holding pages | Destination chapters, comparison, discovery map | Holding pages for all 15 communities and 3 regions; full build in Stage F |
| Case studies and journal | Holding pages | Verified stories, articles | Homepage sections state that content is in preparation; nothing invented |
| Perspective agent | None | Contextual AI advisor | Not in this stage (Stage H) |
| Sanity, Cloudinary, Airtable | Not created | Content, media and research back end | Not created; no account was authorised for this stage |
| Tailwind CSS | Not used | Listed in the stack | Not adopted; decision D-21 |

## What was built

- **Navigation:** transparent over the hero, compact solid bar after 72px of scroll, mega menus for Properties, Places and Island Living, a full-screen mobile menu, and a Let’s Talk action in the header at every width.
- **Homepage:** hero; Why James & Miriam with a sticky portrait and nine disciplines; Buy and Sell panels; South Florida and Florida Keys gateways with distinct treatments; a nine-place Signature Places gallery; The Islanders Home; From Experience; Perspectives; personal closing.
- **Motion system:** tokens for duration and easing, five patterns, no library.
- **Holding pages:** both property searches, three regions and fifteen communities, so every link on the homepage and in the menus resolves.
- **Structured data:** RealEstateAgent on the homepage.

## Content decisions made to avoid fabrication

| Concept board shows | What the build does |
| --- | --- |
| Four case-study cards with outcomes | No cards. The section says case studies are in preparation and shows how each will be told |
| A quotation attributed to James | Omitted. No quotation was supplied |
| A phone number, email and web address | Not used. The footer keeps the details already in `lib/site.ts`, marked for verification |
| A Brown Harris Stevens logo | Not drawn or copied. The brokerage name is set in type at the same size as the team name |
| Bronze buttons with white labels | Not used; the combination fails contrast |
| Skyline, island and interior imagery | Not used or cropped. Marked placeholders state the photograph each slot needs |
| A handwritten signature | Omitted |

Lifestyle lines for each place in `lib/places.ts` are draft copy for James & Miriam to approve. Lines such as “We have lived here” come from the charter’s personal story.

## Performance report

Measured on the production build served locally, Chrome, no network throttling. These are laboratory figures, not the 75th-percentile field data Addendum C targets; field data exists only once real visitors use a deployed site.

| Measure | Desktop 1440 | Mobile 390 | Target |
| --- | --- | --- | --- |
| Largest Contentful Paint | 0.29 s | 0.15 s | 2.5 s or less |
| Cumulative Layout Shift, including a full scroll | 0.003 | 0.000 | 0.1 or less |
| Interaction to Next Paint | Not measurable in the lab | Not measurable in the lab | 200 ms or less |
| Page weight transferred | 295 KB | 301 KB | No target set |
| JavaScript transferred | 152 KB | 152 KB | No target set |
| Fonts | 56 KB | 56 KB | |
| CSS | 8 KB | 8 KB | |

- The hero has no photograph yet, so the LCP figure will rise when one is added. The hero image must be preloaded, sized and not lazy-loaded.
- The supplied photograph is delivered by the Next.js image optimizer in responsive sizes; the two source files are 72 KB and 73 KB.
- No animation library is loaded.

## Accessibility report

| Check | Result |
| --- | --- |
| axe-core, WCAG 2.0 to 2.2 A and AA plus best practice, homepage at desktop and mobile | 0 violations, 45 rules passed |
| axe-core on a calculator, a region page and a holding page | 0 violations |
| Contrast flagged by axe as needing manual review (text over layered backgrounds) | Reviewed by token: every text pairing in use is 6.8:1 or higher |
| One H1; headings in order | Pass |
| Keyboard: menu opens with Enter, Tab moves into the panel, Escape closes and returns focus | Pass |
| Mobile menu: focus moves in, page behind is inert, Escape closes | Pass |
| Reduced motion: no element hidden, no transitions | Pass, 0 of 56 reveal elements hidden |
| JavaScript disabled: all content present and visible; menu links in the page source | Pass |
| Touch targets | 44px or larger for navigation, buttons and gallery controls |
| Console errors at three widths | None |

Not tested: screen readers, browsers other than Chrome, real devices, 200% zoom and text-spacing overrides.

## Other checks

| Check | Result |
| --- | --- |
| Unit tests | 25 of 25 pass |
| Type check | Pass |
| Production build | Pass, 44 static routes |
| `noindex` and robots lock | Unchanged from stage 01A |

## Constraint check

| Instruction | Result |
| --- | --- |
| Continue in the existing repository and Vercel project | Kept |
| Do not deploy to public production | Kept: preview deployment only, behind Vercel sign-in |
| Do not modify unrelated projects | Kept |
| Do not fabricate property data or results | Kept; see the table above |
| Do not embed or crop the concept boards | Kept; the boards are not in the repository |
| Do not advance to later stages | Kept; Stage D is not started |

## Outstanding requirements

**Photography and film**

1. Hero: South Florida waterfront photograph or short film, with a poster frame and a mobile crop.
2. Buy panel and Sell panel: one image each.
3. Gateways: South Florida and the Florida Keys.
4. Nine Signature Places: Miami, South Miami, Pinecrest, Fort Lauderdale, Florida Keys, Captiva, Sanibel, North Captiva, Useppa Island.
5. The Islanders Home aerial; first Perspectives lead image.
6. Written confirmation of rights for each, and for the supplied couple photograph before any public launch.

**Logos and brand**

7. Official Brown Harris Stevens logo files and brand, lockup and disclaimer standards; approval of the palette.
8. Any James & Miriam or Islanders Home mark to be used on this site.

**Content**

9. Approval or replacement of the draft lifestyle line for each place.
10. Verified case studies with evidence and consent.
11. First Perspectives articles.
12. Verified contact details, including Miriam’s.

**Integrations and accounts**

13. Make the GitHub repository private.
14. Sanity project, Cloudinary folder plan and Airtable base: approval to create each.
15. IDX licences for South Florida and the Florida Keys.
16. Decision D-21 on Tailwind CSS.

## Open issues

1. The repository is public. The supplied photograph is therefore not committed, and the deployed preview shows a marked placeholder in its two positions. The local build, and the screenshots, include it.
2. The first Vercel deployment, on 12 December, became the project’s production deployment. It is behind Vercel sign-in and has no custom domain.
3. Sanity, Cloudinary and Airtable are named in Addendum C but nothing has been created in them.
