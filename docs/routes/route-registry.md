# Route registry — JPMP-WEB-001

No route goes live until it is listed here with a template and an index rule. All URLs are lowercase, hyphenated and end with a slash.

Status: **Built** (real page), **Holding** (placeholder, noindex), **Planned** (not in the app yet), **Reserved** (not to be created until a condition is met).

The whole site is noindex until launch is approved. The Index column is the rule that applies after launch.

| Route | Template | Index | Status | Session |
| --- | --- | --- | --- | --- |
| `/` | Home | Yes | **Built**: Addendum C homepage, sections 01 to 09 | Stage C |
| `/buy/` | Advisory hub | Yes | Holding | 02B |
| `/buy/[topic]/` | Advisory page | Yes | Planned | 02B |
| `/sell/` | Why Sell With Us (CS-03) | Yes | Built | CS-03 |
| `/sell/luxury-home-strategy/` | Advisory page | Yes | Planned | 02B |
| `/sell/home-valuation/` | Valuation request | Yes | Planned | 02B |
| `/complex-situations/` and `/complex-situations/[situation]/` | Advisory hub and page | Yes | Planned | 02B |
| `/properties/` | Properties gateway | Yes | Holding | 03A |
| `/properties/south-florida/` | Property search with map | Base URL only | **Built for review**: map, two unverified examples, one invented sample; feed not connected | Stage E (part) |
| `/properties/south-florida/[address-slug]-[listing-id]/` | Property detail | Per MLS rules; samples and examples never indexed | **Template built**: `SAMPLE-SF-0001`, `EXAMPLE-SF-0001`, `EXAMPLE-SF-0002` | Stage E (part) |
| `/properties/florida-keys/` | Property search with map | Base URL only | **Built for review**: map, two unverified examples, one invented sample; feed not connected | Stage E (part) |
| `/properties/florida-keys/[address-slug]-[listing-id]/` | Property detail | Per MLS rules; samples and examples never indexed | **Template built**: `SAMPLE-FK-0001`, `EXAMPLE-FK-0001`, `EXAMPLE-FK-0002` | Stage E (part) |
| `/properties/barrier-islands/` | Curated properties with map (no feed) | To set | **Built for review** with two unverified examples. Nothing may be advertised here until a permission record exists (D-06) | Stage E (part) |
| `/properties/barrier-islands/[address-slug]-[listing-id]/` | Property detail | Examples never indexed | **Template built**: `EXAMPLE-BI-0001`, `EXAMPLE-BI-0002` | Stage E (part) |
| Search URLs with filter, sort or page parameters | Property search | No | Planned | 03A, 03B |
| `/places/` | Places hub | Yes | Holding | 04A |
| `/places/south-florida/`, `/places/florida-keys/`, `/places/barrier-islands/` | Region hub | Yes | Holding | 04A |
| `/places/[region]/[community]/` (15 communities) | Community | Yes | Holding | 04A |
| `/islanders-home/` | Islanders Home hub | Yes | Holding | 04B |
| `/islanders-home/[guide]/` | Island guide | Yes | Planned | 04B |
| `/our-story/` | Our Story | After approval | Built, in review | CS-04 |
| `/our-story/james-papagno/`, `/our-story/miriam-papagno/` | Advisor profile | After approval | Built, in review | CS-04 |
| `/james`, `/miriam` | Redirect to the profile | No | Redirect | CS-04 |
| `/perspectives/` | Editorial index | Yes | Holding | 05A |
| `/perspectives/[slug]/` | Article | Yes | Planned | 05A |
| `/case-studies/` | Case study index | Yes | Holding | 05A |
| `/case-studies/[slug]/` | Case study | Verified and consented only | Planned | 05A |
| `/tools/` | Tools hub | Yes | **Built** | 06B |
| `/tools/home-ownership-cost/` | Calculator | Yes | **Built** | 06B |
| `/tools/seller-net-proceeds/` | Calculator | Yes | **Built** | 06B |
| `/tools/investment-return/` | Calculator | Yes | **Built** | 06B |
| `/tools/island-ownership-cost/` | Calculator | Yes | **Built** | 06B |
| `/contact/` | Contact | Yes | Built, no form yet | DA-01 |
| `/legal/privacy/`, `/terms/`, `/accessibility/`, `/fair-housing/`, `/mls-disclosures/` | Legal | Yes | Holding, awaiting approved text | 08A |
| `/es/` | To set | Pending D-07 | Reserved | — |
| `/studio/` | Sanity Studio | No | Planned | 01B |
| `/robots.txt` | System | n/a | Built: disallows everything until launch | 01A |
| `/sitemap.xml` | System | n/a | Planned | 07A |
| Not-found page | Not found | No | Built | 01A |

## CS-01 route-change register (13 December 2026)

Sitemap V2.0 (Addendum G) and Addendum I. No existing URL changed or was removed.

| Change | Route | Notes |
| --- | --- | --- |
| Added | `/next-move/` | Labelled holding page. Its six child pages belong to CS-05 and are not linked. |
| Rebuilt | `/` | Eight editorial chapters from `content/home.ts`. |
| Label only | `/places/barrier-islands/` and its four island guides | Shown as Florida's Gulf Coast Islands. URLs kept. |
| Label only | `/properties/barrier-islands/` | Shown as Florida Gulf Coast Islands Properties. URL kept. |
| Navigation | Top bar | Buy, Sell, Next Move, Properties, Places, Our Story, and Let's Talk. |
| Navigation | Island Living, Perspectives | Moved out of the top bar. Islanders Home leads the Places menu. Perspectives, Tools of the Trade and Case Studies are in the mobile menu and footer. |
| Not created | `/properties/picks/`, `/perspectives/walk-with-us/`, `/perspectives/eyes-of-capital/`, `/our-story/james-papagno/`, `/our-story/miriam-papagno/` | Later sessions. Nothing links to them. |
| Open | `/case-studies/` | Sitemap V2.0 places it at `/perspectives/case-studies/`. Left where it is until a redirect is approved. |

## CS-02 route-change register (13 December 2026)

| Change | Route | Notes |
| --- | --- | --- |
| Rebuilt | `/buy/` | Holding page replaced by the buyer advisory page, from `content/buy.ts`. |
| None | every other route | No route added, moved or removed. |
| Not linked | `/properties/picks/`, `/perspectives/walk-with-us/` | Named in the copy as destinations. They do not exist, so no link is shown. |

## Domains (14 December 2026)

| Address | Role | Status |
| --- | --- | --- |
| `papagnoteam.com` | The one public address. Canonical origin. | Bought. Not connected. |
| `www.papagnoteam.com` | Redirects to `papagnoteam.com`. | Not connected. |
| `papagno.team`, `www.papagno.team` | Redirect to `papagnoteam.com`. | Bought. Not connected. |
| `james.papagnoteam.com` | James, individually. | Redirect rule written (DA-01). Not connected. |
| `miriam.papagnoteam.com` | Miriam, individually. | Redirect rule written (DA-01). Not connected. |
| `james-miriam-real-estate.vercel.app` | Protected working address. | Live, sign-in protected, not indexed. |

## CS-05 route-change register (30 December 2026)

Addenda F and G. No existing URL changed.

| Change | Route | Notes |
| --- | --- | --- |
| Rebuilt | `/next-move/` | Holding page replaced by the landing page, from `content/nextMove.ts`. In review: noindex, out of the sitemap. |
| Added | `/next-move/more-space-less-house/`, `/next-move/living-together/`, `/next-move/lifestyle-and-relocation/`, `/next-move/new-beginnings/`, `/next-move/estate-and-inherited-property/`, `/next-move/equity-build-or-renovate/` | One template, six `lifeTransition` records. In review: noindex, out of the sitemap. |
| Not created | `/next-move/assessment/` | Later session. Any other address under `/next-move/` is not found. |
| Navigation | Top bar | Next Move returns to the six-item menu now that its page is built. |
| Switched off | `/islanders-home/` | Owner instruction, 30 December 2026: no Islanders Home reference for now. The holding page is not built, and the homepage chapter, the Places menu feature and the Buy page link are hidden, while `NEXT_PUBLIC_SHOW_ISLANDERS` is unset. |
