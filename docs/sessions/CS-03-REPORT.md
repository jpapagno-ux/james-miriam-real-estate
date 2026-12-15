# CS-03 report: Why Sell With Us, "See Beyond the Sale."

14 December 2026. Route `/sell/`. Branch `session/cs-03-sell`, built on the DA-01 branch.
Baseline and rollback commit: `717c615` (DA-01). Package: `docs/sessions/CS-03-BRIEF.md`,
`docs/content/CS-03-SELL-PAGE.md`, `docs/content/CS-03-SEO-AEO.json`.

## Gate 0

| Gate | Finding |
| --- | --- |
| DA-01 complete | Yes, commit `717c615`, QA in `DA-01-REPORT.md`. |
| DA-01 owner acceptance | Not stated in so many words. James was told DA-01 awaited his acceptance and replied with the CS-03 authorization; that is recorded here as acceptance for preview. He can withdraw it. |
| CS-02 acceptance | Merged on James's instruction. Copy acceptance never stated. Open. |
| Loan build acceptance | No loan build exists in this repository. James: "Loan build we will create next." |
| Analytics, CRM, consent component | None exist. Lead features gated (below). |
| `DATA-AND-TOOLS.md` | Named in the brief, not in the package. Not followed because not received. |

## What was built

Eleven sections in the brief's order: hero; seller decision framework; preparation options; pricing; marketing; net proceeds (links to the existing calculator); geography (links to the three published region guides); specialist situations; six-step process; six FAQs; seller consultation. The Sell holding page is gone. No new route, calculator, CMS or component library was added.

## Editorial compliance

`tests/cs03.test.ts` compares the page with the approved file both ways: nothing is shown that is not in the copy, and every sentence of the copy is shown, with these exceptions for the owner:

1. **Two sentences withheld.** "Verify service areas and link only published guides." and "Keep separate lending identity and disclosures intact." read as instructions to the builder. Both were followed; neither is displayed. Say so if they should be shown.
2. **"barrier islands".** The approved copy uses the phrase once. Addendum I discourages it; the sentence also names all four islands, so it was kept as written.
3. **"The Papagno Team".** Used in the eyebrow as approved. The team name still needs Brown Harris Stevens approval.
4. **Typography only.** Apostrophes are typographic; list items start with a capital on screen (the stored text is unchanged).
5. **FAQs are shown open,** as on the Buy page, not as accordions. Every answer is readable without a tap and without JavaScript.
6. **"Meet James & Miriam"** links to `/our-story/`, which is still a holding page.

## Lead routing and integrations

Gated. "Discuss Selling Your Home" and "Request a Seller Consultation" go to `/contact/`, which shows telephone and email. There is no enquiry form, CRM adapter or consent component in the project, so no seller preselection, no James/Miriam routing and no test messages. Sanity is not connected; the page reads `content/sell.ts`, shaped as the `advisoryPage` document `advisory-sell`.

## Checks (local build)

- 82 tests, type check and production build pass.
- `/sell/` at 1440, 768 and 390: 0 accessibility violations, no overflow, one H1, no heading skips, layout shift 0.001.
- Title, description and canonical match the approved metadata. Robots noindex. Structured data: WebPage, Service, team, brokerage, BreadcrumbList. No FAQ, rating or review markup.
- 47 internal links, all load. Page content present with JavaScript off.
- Regression at desktop and phone, all clean: home, buy, james, miriam, contact, tools, seller net proceeds, South Florida properties, Gulf Coast islands guide, next move. Seller calculator example still gives $1,443,500.
- Not checked: hosted preview, real devices, screen readers, external schema validators.

## Blockers before launch

Photography for the hero; enquiry form and lead destinations; Brown Harris Stevens approval of the team name, marketing claims and disclosures; CS-02 copy acceptance; Our Story page.

## Recommendation

GO for preview acceptance. Not a launch recommendation.
