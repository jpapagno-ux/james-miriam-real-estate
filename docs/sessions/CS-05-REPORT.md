# CS-05 completion report: What's Your Next Move?

JPMP-WEB-001 | Session CS-05, Revision 2 | Built 30 December 2026 (Eastern)
Authorized by James on 16 December 2026 and again in conversation on 30 December 2026.

**Recommendation: GO for owner review of the build. HOLD on the push and the protected preview until the repository is private.**

> **Update, 30 December 2026, 11:40 Eastern.** James instructed in conversation: "let's go to CS-05 and push the footer live on the site." The branch was pushed and merged on that instruction, together with the footer compliance commit. The repository was still public at that moment, so risk R-2 stays open and is the owner's to close. The independent review named in Revision 2 did not take place before the merge. The sections below describe the state before this update.

The build is complete and tested on a local copy of the site. It is committed on the branch `session/cs-05-next-move` in the working copy only. Nothing has been pushed, because the repository was still public when this report was written and Revision 2 forbids new commits on a public repository (PC-00A risk R-2). There is therefore no Vercel preview address yet.

## 1. Pre-development checks

| Check | Result |
| --- | --- |
| Owner authorization | Yes: Revision 2 of 16 December, repeated on 30 December ("Yes go") |
| Repository privacy (R-2) | **Fails.** GitHub reports `jpapagno-ux/james-miriam-real-estate` as public (checked 30 December, 05:50 Eastern) |
| Latest commit on main | `434a13b`, pull request 10, 15 December. The package cites `4aa96bf`, one merge earlier |
| Rollback reference | main at `434a13b` |
| CS-04 preview acceptance | Recorded as CS5-01 in the decision log. Narrative approval by James and Miriam is still open |
| Vercel protection | Previews and deployment addresses require sign-in and are noindex. Production has been public and indexable since 15 December (LAUNCH-01, LAUNCH-02) |
| Secrets in the current files | None found by pattern scan. Commit history not scanned |

## 2. What was built

| Route | Page |
| --- | --- |
| `/next-move/` | Landing: hero, six pathway cards, the 360° Perspective in brief, the four existing calculators, private consultation |
| `/next-move/more-space-less-house/` | More Space. Less House. |
| `/next-move/living-together/` | Living Together |
| `/next-move/lifestyle-and-relocation/` | A Different Lifestyle |
| `/next-move/new-beginnings/` | A New Beginning |
| `/next-move/estate-and-inherited-property/` | When Life Changes |
| `/next-move/equity-build-or-renovate/` | Stay. Sell. Or Solve? |

Each pathway page has, in order: title and direct answer, decision factors, options and tradeoffs, local questions where the copy has them, related pages, related calculators, two questions as accordions, byline, and a private consultation. Any other address under `/next-move/`, including `/next-move/assessment/`, returns not found.

Next Move is back in the six-item menu and in the footer, because its page is now built.

### Components and files

| File | Role |
| --- | --- |
| `content/nextMove.ts` | One `advisoryPage` record and six `lifeTransition` records. The only place the copy lives |
| `content/seo/next-move.json` | Titles and descriptions, from the package |
| `components/nextmove/index.tsx` | `PathwayGrid`, `PerspectiveContext`, `TransitionBody`, `Byline`, `OtherPathways` |
| `app/next-move.css` | Layout from the existing design tokens |
| `app/(site)/next-move/page.tsx`, `[pathway]/page.tsx` | The two templates |
| Reused unchanged | `EditorialHero`, `CapitalView`, `FaqList`, `PersonalConsultation`, header, footer, the four calculators |
| `tests/cs05.test.ts` | 22 tests |

### Copy

Every sentence is the package's own; a test compares each one with `docs/content/CS-05-NEXT-MOVE.md`. The package is written in brief form, so each "Consider a, b and c" line is shown as a list of factors. The card titles and summaries on the landing page are the homepage's six pathways, from one source.

Not shown, and recorded in the content file as withheld:

| Source text | Why |
| --- | --- |
| "avoid steering" | Instruction to the builder |
| "No targeted marketing or sensitive inference." | Instruction to the builder. Followed |
| "Avoid predictions about inheritance tax or ownership rights." | Instruction to the builder. Followed |
| Loan Studio link | No such route or content exists here |
| Construction guidance links (two pages) | No such page exists |
| Islanders Home link | Owner instruction of 30 December |

Six section labels are mine and are not in the package: "Six ways to look at it", "What to consider", "Options and tradeoffs", "Local questions", "Related", "Questions", plus "Other pathways" and "By". They name parts of the page. The consultation heading "Let's Talk About What's Next" is the Buy page's.

### The Islanders Home, switched off

Owner instruction during the build: "This is a local site, no Islanders reference at all for now." One switch, `showIslanders` in `lib/release.ts`, now hides the homepage chapter, the Places menu feature, the Buy page link and the `/islanders-home/` holding page. The content is kept; setting `NEXT_PUBLIC_SHOW_ISLANDERS=true` brings it all back. This changes the accepted homepage (CS-01) and Buy page (CS-02) by removing one chapter and one link.

The Island Ownership Cost calculator and the words "island residences" in the approved copy remain. They are about island property in general, not the Islanders Home brand. Say so if they should go too.

## 3. Search and answer engines

| Check | Result |
| --- | --- |
| Titles and descriptions | Seven, identical to the package, all unique across the site, within 70 and 160 characters |
| One H1 per page | Yes, all seven |
| Canonical | `https://papagnoteam.com/next-move/...` on every page; never a preview address |
| Structured data | `WebPage` and `BreadcrumbList` only. No FAQ, rating or review markup |
| Direct answer | Server-rendered directly under the H1 on each pathway page |
| Indexing | `noindex, nofollow` on all seven pages, on every environment, while they are in review |
| Sitemap | No Next Move address in `/sitemap.xml` |
| Thin or city variants | None. Six pages, no location copies |

Because production is indexable, merging this branch puts the seven pages on the public site, still noindex. Switching them to indexable is a separate decision: set `publicationState` to `approved` and add them to the sitemap.

## 4. Accessibility and regression

Commands run, all on 30 December 2026:

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass, no errors |
| `npx vitest run` | 115 of 115 pass in 12 files (93 before, 22 new) |
| `npm run build` | Pass. All routes prerendered, including the seven new ones |
| axe-core 4 (WCAG 2 A, AA, 2.1 AA, best practice) in Chrome | 0 violations on 35 page loads: the seven new pages at 1440, 820 and 390 pixels wide, and 14 existing pages at 1440 |
| Horizontal overflow | None at any of the three widths |
| Keyboard | Every pathway card is reachable by Tab and shows a focus outline |
| Reduced motion | Card hover movement is off under `prefers-reduced-motion` |
| Console errors | None |
| Existing pages | Home, Buy, Sell, Our Story, both profiles, Contact, Tools and all four calculators, Properties, Places: all load, one H1 each, 0 violations |
| Feed separation, launch clearance, calculators | Their existing tests pass unchanged, apart from the menu test, which now expects Next Move |

Not done: a real phone or tablet, and a screen reader. Both remain pending. No performance measurement was taken; the pages add one small stylesheet and no script.

## 5. Loan Studio integration status

Not integrated. No route, page, component or content named Loan Studio exists in this repository or in the `james-miriam-real-estate` Vercel project. No link is shown and nothing was built in its place. The four existing calculators are linked, not copied. Needed: the address of Loan Studio, or confirmation that it is a separate application.

## 6. J&M Property Advisor, enquiries and Sanity

- **Advisor:** not placed on these pages. It stays on property pages only. No visitor detail is sent anywhere from a Next Move page.
- **Enquiries:** every call to action goes to `/contact/`. There is no form and no lead destination yet, so no life-event field exists to collect.
- **Sanity:** not connected. The content is typed local records that match the existing `advisoryPage` and `lifeTransition` types. No schema type was added. Five fields used here have no home on `lifeTransition` yet; see `docs/content/sanity-migration.md`.

## 7. Outstanding

1. Make the repository private. Then the branch is pushed, Vercel builds the protected preview, and this report gets its address.
2. Scan the commit history for exposed credentials once the repository is private.
3. Where Loan Studio lives.
4. Photography: the hero panels are plain tonal backgrounds until authorized photographs are supplied.
5. Whether the Island Ownership Cost calculator and "island" wording stay, given the Islanders instruction.
6. Real device and screen reader checks.
7. From before: Our Story narrative approval, legal page text, footer brokerage disclosure, enquiry form destination, domain DNS (held at the owner's instruction).

## 8. Owner review checklist

- [ ] The six card titles and summaries on the landing page
- [ ] Each pathway's direct answer and factors read as intended in list form
- [ ] The eight section labels listed in section 2
- [ ] The Islanders Home chapter being off the homepage
- [ ] Merge to main, which makes the pages public and noindex

## 9. Commit and rollback

| Item | Value |
| --- | --- |
| Branch | `session/cs-05-next-move` (local only until the repository is private) |
| Baseline | main at `434a13b` |
| Rollback | Do not merge; or after a merge, revert the merge commit to return to `434a13b` |
| Protected preview | Pending the push |

Stopped here. No CS-06, Property Collection, IDX, new infrastructure, DNS change or production change was made.
