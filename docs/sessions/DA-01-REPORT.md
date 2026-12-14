# JPMP-DA-01 report: PapagnoTeam.com, advisor pages and brokerage integration

14 December 2026. Branch `session/domain-papagnoteam` (pull request 7). Baseline and rollback commit: `2eb2f75`.
Instructions: `docs/charter/ADDENDUM-J-DA-01.md`. Nothing is connected, indexed or released.

## Conflicts found, and how each was handled

| # | DA-01 says | Current build / earlier instruction | Handling |
| --- | --- | --- | --- |
| 1 | Miami Beach office: 1820 Bay Rd | James, same day: "Use south pointe office and South Miami as we use both offices" (40 South Pointe Drive, Suite 110) | South Pointe kept. Confirmed by James the same day. |
| 2 | Logo in supplied charcoal, white on dark only after approval, no recolouring | Navy and ivory recolour approved in chat earlier the same day | Switched to the supplied charcoal and white. White remains provisional. |
| 3 | Proposed tagline "Two Perspectives. One Commitment." | Approved "Experience Changes Your Perspective." | Approved line kept. **Owner decision.** |
| 4 | Advisor pages at `/james` and `/miriam` | Registry had planned, never built, `/our-story/james-papagno/` and `/our-story/miriam-papagno/` | Built at `/james/` and `/miriam/`. Planned routes withdrawn; nothing linked to them. |
| 5 | "The loan build section has just been completed" | This repository has the four Tools of the Trade calculators and the Buy page capital section. No separate loan section exists here. | Calculators regression-tested. **Confirm whether the loan build lives in another project.** |
| 6 | Preserve GA4, CRM and Klaviyo wiring | None exists in this repository | Nothing added. Needs a GA4 ID, consent approach and lead destinations. |
| 7 | Domain "purchase planned, not verified" | James reports both domains bought at GoDaddy | Recorded. Ownership is confirmed when the domains are added in Vercel. |
| 8 | Addendum G: no additional brands | Two individual entrances | Read as entrances to one brand, not new brands. No new brand names or logos were made. |

## What was built

- `/james/` and `/miriam/`: name, role, direct contact, areas of focus, service regions, shared site links, brokerage logo, office cards, ProfilePage data. James's page has a separate mortgage licence section (NMLS ID only).
- `/contact/`: both advisors and both brokerage offices as text, replacing the holding page. No form yet.
- Office records in `lib/site.ts`, reused by the footer, contact page and advisor pages. South Miami telephone 305.662.9975 added. Miami Beach has no telephone.
- Redirect rules: `james.` and `miriam.` to their pages, `www.` and `papagno.team` to the apex. Query strings carried.
- `sitemap.xml` (apex addresses, finished pages only) and a sitemap line in `robots.txt` once indexing is approved.
- Stable identifiers for website, team, each advisor and the brokerage, shared by the homepage and advisor pages.
- Phone fix: a long button label on the calculator pages pushed the page 20px sideways at 390px. Pre-existing; buttons now wrap.

## Checks (local build)

- 76 tests, type check and production build pass.
- Accessibility scan: 0 violations on home, buy, james, miriam, contact, tools and one calculator, desktop and 390px. No horizontal overflow. One H1 per page. 44 internal links, all 200.
- Redirects, tested with host headers: `james.papagnoteam.com/?utm_source=x` gives 308 to `https://papagnoteam.com/james/?utm_source=x`; same for Miriam; `www` and `papagno.team` give 308 to the apex; apex gives 200 (no loop). On `www` and `papagno.team`, inner pages take a second hop to add the closing slash; the Vercel domain redirect set at launch removes it.
- Canonical tags point to `https://papagnoteam.com/...` on every page checked. Meta robots and the `X-Robots-Tag` header are both noindex. `robots.txt` disallows everything.
- Calculators: `/tools/` and all four tools return 200; ownership cost example computes $18,270 as before; no file under `lib/calculators`, `components/Calculator.tsx` or `app/(site)/tools` changed.
- Not checked: the hosted preview, real devices, screen readers, live DNS, TLS, Search Console, external schema validators.

## Missing data and approvals

Biographies; portraits (and a private repository first); Miriam's confirmed specialties; Miriam's NMLS ID, if any; appointment links; registered brokerage name and disclosure text; official vector logo and approval of the white version, the team name and placement; REALTOR mark file; Miami Beach office choice and telephone; verification of both office affiliations; GA4 ID and consent approach; lead destinations for team, James and Miriam; compliance approval of the mortgage wording.

## DNS checklist (for launch, after approval)

1. Add `papagnoteam.com`, `www.papagnoteam.com`, `james.papagnoteam.com`, `miriam.papagnoteam.com`, `papagno.team` and `www.papagno.team` to the Vercel project; set all but the apex to redirect.
2. Copy the exact records Vercel displays into GoDaddy. Do not guess values.
3. Before changing anything at GoDaddy, export the current records. Keep every MX and TXT record.
4. Wait for Vercel to show each host as valid with a certificate.
5. Re-run the redirect tests against the live hosts.
6. Only then set `SITE_INDEXABLE=true` for production, verify in Search Console and submit the sitemap.

Rollback: revert to `2eb2f75`, or remove the domains in Vercel.
