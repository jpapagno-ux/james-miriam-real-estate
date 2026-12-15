# CS-04 Our Story and LC-01 launch clearance: report

14 December 2026. Branch `session/cs-04-our-story`. Baseline and rollback commit: `4b8b8a1` (main after CS-03).
Package: `docs/sessions/CS-04-BRIEF.md`, `docs/content/CS-04-OUR-STORY.md`, `docs/content/CS-04-SEO-AEO.json`.
Owner acceptance recorded the same evening: CS-03 accepted, PC-00A plan accepted, launch clearance authorized.

## CS-04: what was built

| Route | Content |
| --- | --- |
| `/our-story/` | Hero; two perspectives with a card for each advisor; Our Florida journey (a section, six places, no dates); the CS-01 360° component with its approved twelve explanations; connected decisions; life changes; consultation |
| `/our-story/james-papagno/` | Career narrative, Through the Eyes of Capital, Build From the Ground Up, From city to island, contact, NMLS ID, offices |
| `/our-story/miriam-papagno/` | A home is about how you live, A perspective shaped by experience, Se habla español, contact, offices |

### Route reconciliation

DA-01 put the profiles at `/james/` and `/miriam/`. CS-04 asks for them under `/our-story/`. There is now one profile per person at the CS-04 address. `/james` and `/miriam` redirect there permanently, and `james.papagnoteam.com` and `miriam.papagnoteam.com` redirect there in one hop with query strings kept. Person identifiers in structured data moved with the pages.

### Editorial compliance

`tests/cs04.test.ts` checks that every narrative line on the three pages is in the supplied copy. Departures for the owner:

1. **Status.** The copy is headed "proposed for owner approval" and the editorial gate asks Miriam and James each to approve their own narrative, title and language line. All three pages are therefore in review: noindex and out of the sitemap until that approval is given.
2. **Miriam's Picks and Walk With Us** are not shown on Miriam's page. The design brief says to show them when actual content exists; none does. The copy is stored.
3. **Links to pages that do not exist are hidden,** as the brief requires: Mortgage & Financing, Build From the Ground Up, Through the Eyes of Capital, Explore Our Picks (no routes yet), and The Islanders Home and Your Next Move (holding pages). Each appears automatically when its page is built.
4. **Withheld:** the builder note under the 360° section, and the closing "Editorial gate" paragraph.
5. **Journey labels** ("Lived", "Second home, more than six years", "Home-building journey") are taken from the copy's own sentence. No dates are shown because none were supplied.
6. **Portraits** are not shown. No approved individual portraits exist and the couple photograph stays out of the repository while it is public.
7. **DA-01 items changed:** the proposed mortgage-licence wording was replaced by the CS-04 sentence on the same point; Miriam's proposed focus categories are no longer displayed; James's remain stored.

### Not done, reported as blocked

Sanity is not connected: content is typed local records with the stable IDs `brand-story`, `team-james-papagno`, `team-miriam-papagno`. Base44 retrieval of the new content was not connected or tested. Klaviyo: nothing sent or configured.

## LC-01: launch clearance

One switch, `NEXT_PUBLIC_SHOW_DEMO`, off by default.

| Item | Public build now |
| --- | --- |
| Six example listings and the sample listings | Not shown; their pages return 404; each area page says listings are not shown yet and invites a call or email |
| "Preview placeholder" captions | Gone. Decorative panels remain as plain tonal backgrounds; portrait frames are omitted |
| "Private preview" and "Preview note" lines | Gone |
| Footer reminder about missing brokerage disclosures | Hidden. **The real disclosure text is still required before launch** |
| Menus | Buy, Sell, Properties, Places, Our Story, Tools of the Trade. Next Move, The Islanders Home, Perspectives and Case Studies return when built |
| `/properties/` and `/places/` | Real index pages listing the three areas, replacing holding pages |

Still visible and for the owner to judge: homepage and Buy page sections that link to the Next Move, Islanders Home and Perspectives holding pages; the place guides, which say they are being built; hero panels without photographs.

## Checks (local build)

- 93 tests, type check and production build pass.
- 14 pages at desktop and phone, the three new pages also at tablet: 0 accessibility violations, no overflow, one H1 each, no heading skips. Layout shift 0 to 0.003 on the new pages.
- Titles and descriptions match the supplied metadata and are unique. Canonicals on papagnoteam.com. All noindex.
- Structured data: AboutPage, ProfilePage, Person, team, brokerage, BreadcrumbList. No ratings, reviews, credentials or sameAs links.
- 43 internal links, all load. `/james`, `/miriam` and both personal hosts redirect correctly. An example listing address returns 404. Seller calculator unchanged.
- Not checked: hosted preview, real devices, screen readers, external validators.

## Recommendation

CS-04: GO for preview acceptance; REVISE before publication until Miriam and James approve their narratives.
LC-01: the build work is done; launch remains blocked on the brokerage items.
