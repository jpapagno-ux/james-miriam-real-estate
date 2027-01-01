# Decision log — JPMP-WEB-001

One row per decision. Decisions change only by pull request.

## Decided

| ID | Date | Decision | Decided by | Source |
| --- | --- | --- | --- | --- |
| R-01 | 2026-12-08 | Master Charter v1.1 amends v1.0. Anything v1.1 is silent on stays in force from v1.0. | James | Accepted reconciliation |
| R-02 | 2026-12-08 | The Islanders Home lives at `/islanders-home/`; the navigation label is "Island Living". | James | Accepted reconciliation |
| R-03 | 2026-12-08 | One canonical page per place under `/places/`. City search is a filter preset, not a second indexed page. | James | Accepted reconciliation |
| R-04 | 2026-12-08 | Listing URLs sit under each feed's own tree (`/properties/south-florida/…`, `/properties/florida-keys/…`). | James | Accepted reconciliation |
| R-05 | 2026-12-08 | The v1.0 market list stands: five South Florida, six Florida Keys, four barrier-island communities. Guides are added without removing communities. | James | Accepted reconciliation |
| R-06 | 2026-12-08 | Case studies live at `/case-studies/`. | James | Accepted reconciliation |
| R-07 | 2026-12-08 | Home valuation lives at `/sell/home-valuation/`. | James | Accepted reconciliation |
| R-08 | 2026-12-08 | Five legal pages: privacy, terms, accessibility, fair housing, MLS disclosures. | James | Accepted reconciliation |
| R-09 | 2026-12-08 | The Perspective agent retrieves from published Sanity content. Airtable records approvals and research only. | James | Accepted reconciliation |
| R-10 | 2026-12-08 | One decision log, in this repository. | James | Accepted reconciliation |
| R-11 | 2026-12-08 | Repository and Vercel project name `james-miriam-real-estate`; Cloudinary namespace `jpmp-real-estate/`. | James | Accepted reconciliation |
| R-12 | 2026-12-08 | Session numbering follows the baseline roadmap (00B, 01A … 09A). | James | Accepted reconciliation |
| D-03a | 2026-12-08 | Brown Harris Stevens is a go for the site, as stated by James. Written BHS brand and advertising standards are still to be filed. | James | Chat |
| D-06a | 2026-12-08 | Barrier-island live feeds come later. Until then a small curated set of properties is entered manually (Airtable and Cloudinary), limited to properties the team is permitted to advertise. | James | Chat |
| D-19 | 2026-12-08 | Build order: foundation (01A) and calculators (06B) first. Code in a new private GitHub repository; no Vercel project yet. | James | Chat |
| C-01 | 2026-12-12 | Addendum C (Premium Design & Digital Experience) adopted; filed at `docs/charter/ADDENDUM-C.md`. Stages run A to I, each reviewed before the next. | James | Chat |
| C-02 | 2026-12-12 | No animation library. CSS transitions, CSS scroll-driven animation and one IntersectionObserver cover Stage C. Revisit only if a later stage needs timeline or pinned-scroll scenes. | Build decision, for review | Stage A–C report |
| C-03 | 2026-12-12 | Vercel project `james-miriam-real-estate` created under James Papagno Projects, linked to this repository, Vercel sign-in required on all deployments. | James | Chat |
| C-04 | 2026-12-12 | The concept boards are AI-generated references for layout only. They are not stored in the repository, cropped or published. | Asset handoff note | Visual handoff README |
| C-05 | 2026-12-12 | Two invented sample listings (Miami and Islamorada) built to review the property page. Each is flagged `isSample`, labelled on the page, never indexed, and removed when its feed is connected. | James | Chat |
| C-06 | 2026-12-12 | Featured properties: James & Miriam keep a list of MLS numbers with an area and a note; the site pulls live data by ID. Other brokers' listings carry the listing broker's credit and are labelled as picks, not as the team's listings, pending MLS rules. | James, for MLS confirmation | Chat |
| C-07 | 2026-12-12 | Agent knowledge on property pages: permitted MLS fields, county property appraiser and flood data, and the site's own content. Courthouse documents (deeds, mortgages, liens, foreclosure filings) stay out of the public chat. | Proposed, for review | Chat |

## Open

| ID | Decision needed | Owner | Needed by |
| --- | --- | --- | --- |
| D-01 | Supply the approved design references (brand boards, homepage, property viewing, island lifestyle) | James | 00B |
| D-02 | Design direction: charter palette versus the approved Islanders Home system; type families. Bronze `#A17B46` fails AA contrast for normal text. | James | 00B |
| D-03 | Written BHS brand, lockup, disclaimer and team-naming standards; exact licensed brokerage name | James with BHS | 02A |
| D-04 | South Florida: which MLS or MLSs, delivery platform, direct feed or vendor | James with BHS | 03A |
| D-05 | Florida Keys: BHS participation, delivery platform, direct feed or vendor | James with BHS | 03B |
| D-06 | Curated barrier-island properties: the permission record required for each (own listing, BHS listing, or written consent of the listing broker) | James with BHS | Before the first curated property |
| D-07 | Spanish: full pages or a service note | James & Miriam | 02A |
| D-08 | Base44 capability validation, or the in-app fallback | James | 06A |
| D-09 | Lead destination and who responds | James & Miriam | 02A |
| D-10 | Domain | James | 01A close |
| D-11 | Image sources and whether existing stock licences cover this site | James | 02A |
| D-12 | Vercel team and Sanity project ownership | James | 01B |
| D-14 | Trademark status of the four ™ marks; whether the agent keeps the name Perspective | James | 02A |
| D-15 | Which case studies can be published, with evidence and consent | James & Miriam | 05A |
| D-16 | How lending experience is described for James and Miriam under BHS rules | James with BHS | 02A |
| D-17 | Relationship to jamespapagno.com, Miriam Papagno Market Central and the Islanders-Home repository | James & Miriam | 02A |
| D-20 | Verify published contact details in `lib/site.ts`; add Miriam's | James & Miriam | 02A |
| D-21 | Tailwind CSS: migrate the existing plain-CSS token system to Tailwind, as Addendum C lists it, or keep plain CSS | James | Stage D |
| D-22 | Make the GitHub repository private; until then the supplied couple photograph stays out of it | James | Now |
| D-23 | Approve or replace the draft lifestyle line for each place in `lib/places.ts` | James & Miriam | Stage F |
| D-24 | MLS answers to three questions: may other brokers' listings be shown as picks, may listing data be used by an AI assistant, may property pages be indexed | James with BHS | Before Stage E completes |

## Stage E additions (12 December 2026)

Instructed by James in conversation on 12 December 2026.

| ID | Decision | Notes |
| --- | --- | --- |
| E-01 | Six real properties listed by other brokerages are used as **private examples** on the protected preview. | Facts come from public pages and are marked unverified. No listing photograph or listing description is copied. Unknown facts are left blank. Remove before any public launch. |
| E-02 | Each example carries one **AI-generated sample image**, captioned as not being the property. | Stored in Cloudinary under `jpmp-real-estate/properties/<slug>/ai-sample-hero`. |
| E-03 | Airtable base "JPMP-WEB-001 — Curated Properties" (Properties, Media) and the Cloudinary folders were created. | The site does not read from Airtable yet: the example data in the repo is a hand-made copy. A read token in Vercel is needed to connect it. |
| E-04 | Each area has an accent colour, an emblem and a written tag: South Florida "Bay" `#1f5673`, Florida Keys "Reef" `#095f58`, Barrier Islands "Shell" `#963f29`. | Colour is never the only signal. Contrast is tested in `tests/areas.test.ts`. |
| E-05 | Map search uses MapLibre, one map per area, with grouped pins and no scroll capture. | Until `NEXT_PUBLIC_MAP_STYLE_URL` is set, the preview uses OpenStreetMap's public tiles, which are for light testing only and must be replaced before launch. |
| E-06 | `/properties/barrier-islands/` is opened for review with examples only. | The charter rule stands: no barrier-island inventory is advertised without a recorded permission or confirmed feed coverage. |

Open: D-25 map-tile provider and key. D-26 verified facts for the six examples (two have none). D-27 area boundaries on the map (not drawn: no boundary data has been supplied, and none is invented).

| E-07 | The property chat is named **J&M Property Advisor** and runs on a Base44 app of the same name (app ID `6b1d8a5b05c2cf8cbbb4321a`). | Phase 1: answers from one property's recorded facts, uses this site's ownership calculator output, and files showing requests in Base44. The site reaches it through `/api/advisor/` using `ADVISOR_URL`. Not connected until the Base44 app is published and that variable is set. |

Open: D-28 publish the Base44 app and set `ADVISOR_URL` in Vercel. D-29 the advisor's two endpoints are open to anyone who has their address; add a shared secret or rate limit before public launch. D-30 the advisor holds its own copy of the six properties' facts, to be replaced by published content.

## CS-01 (13 December 2026)

Authorized by Addendum H. Governing: Addenda E, F, G, H, I.

| ID | Decision | Notes |
| --- | --- | --- |
| CS1-01 | Homepage rebuilt as eight chapters from the approved copy (Document 2, Addendum I revision). | Copy lives in `content/`, not in components. |
| CS1-02 | Primary navigation follows Sitemap V2.0. | Buy, Sell, Next Move, Properties, Places, Our Story. |
| CS1-03 | "Florida Gulf Coast Islands" replaces "Barrier Islands" everywhere a visitor reads it. | The `barrier-islands` URL segment and internal id are kept. A test fails if the old label returns. |
| CS1-04 | Island names are Sanibel Island, Captiva Island, North Captiva Island (also Upper Captiva) and Useppa Island. | |
| CS1-05 | Homepage structured data is two Person records and the brokerage as an Organization. RealEstateAgent was removed. | Per the metadata file's policy: no verified business entity, address or credential has been supplied. |
| CS1-06 | The four AEO answers are shown inside chapters 02, 03 and 05, marked `proposed` in content. | Document 2 says they need editorial review before publication. |
| CS1-07 | Sanity schema foundation written as seventeen plain schema objects. Sanity is not connected. | `docs/content/sanity-migration.md`. |
| CS1-08 | Base44 homepage context and geographic taxonomy prepared in the existing app. Not published. | `src/lib/site-context.js`, app `6b1d8a5b05c2cf8cbbb4321a`. |

Open: D-31 canonical URLs have no production origin (`productionOrigin` is null). D-32 verified geographic identifiers for Place structured data. D-33 the Base44 app's property records hold a temporary preview URL, which Addendum E forbids in a production contract. D-34 mobile layout shift rose from 0.000 to 0.063 because the hero now holds more text; fixing it needs font metric overrides.

## CS-02 (13 December 2026)

| ID | Decision | Notes |
| --- | --- | --- |
| CS2-01 | James instructed "merge #1 and #5", taken as acceptance of CS-01. Both were merged. | #1 went to `main`. #5 went to its base branch, not `main`: pull requests #2, #3 and #4 are still open, so `main` holds the foundation only. |
| CS2-02 | `/buy/` built from BUY-PAGE.md, which is marked "proposed copy for approval". | Recorded as `inReview`. Not edited. |
| CS2-03 | The six disciplines are imported from the shared record. The buyer page adds only its own elaborations. | A test fails if the shared wording is copied into `content/buy.ts`. |
| CS2-04 | The disciplines use a CSS-only selector on wide screens and are all stacked on phones. | No JavaScript. All text is always in the page. |
| CS2-05 | Picks and Walk With Us show text and a private-preview note. Their two links are hidden. | The destinations do not exist and nothing has been approved. |
| CS2-06 | "Ask the J&M Property Advisor" is not shown on `/buy/`. | The copy allows it only when the integration is verified. Buyer mode is prepared, not connected. |
| CS2-07 | Structured data on `/buy/` is WebPage and BreadcrumbList. No FAQ markup. | Per SEO-AEO.json. |

Open: D-35 approval of the CS-02 copy. D-36 the buyer representation and compensation answer needs Brown Harris Stevens review. D-37 merge order for #2, #3, #4 and this work to reach `main`.

## Domains and brand structure (14 December 2026)

Stated by James in conversation on 14 December 2026.

| ID | Decision | Notes |
| --- | --- | --- |
| DOM-01 | The production domain is `papagnoteam.com`. | Bought at GoDaddy. Recorded in `lib/site.ts` as the canonical origin. Closes D-31. |
| DOM-02 | `papagno.team` was also bought. | It redirects to `papagnoteam.com`. One address is used everywhere. |
| DOM-03 | James and Miriam are promoted as a couple and also individually, on subdomains. | Planned as `james.papagnoteam.com` and `miriam.papagnoteam.com`. Names not yet confirmed. Subdomains are DNS records, not purchases. |
| DOM-04 | No domain is connected to Vercel yet. | The site stays sign-in protected and unindexed until launch is approved. |

Open:
- D-38 A new addendum is being written for the couple-plus-individual structure. It changes Addendum G's rule against additional signature brands, and should say so.
- D-39 Brown Harris Stevens to confirm the "Papagno Team" name and domain under Florida team-advertising rules. The site's visible team name is unchanged until then.
- D-40 Two Brown Harris Stevens office addresses, to be supplied and verified before they appear in the footer or structured data.
- D-41 Logo and its colour tone, to be supplied. Contrast to be tested before use.
- D-42 What each individual subdomain contains, and whether it is a short profile site or a section of the main site.

## Logo, contact details and offices (14 December 2026)

Instructed by James in conversation on 14 December 2026.

| ID | Decision | Notes |
| --- | --- | --- |
| LOGO-01 | The Brown Harris Stevens logo appears in the header and footer in navy `#10232E` on light backgrounds and ivory `#F4F0E9` on dark ones, with `www.PapagnoTeam.com`. | Made from the JPEG James supplied, recoloured only. **Pending:** Brown Harris Stevens approval of the recolouring, and a vector file. On phones the header shows the logo and names; the address is in the footer. |
| CONTACT-01 | James: 561.479.6355, jpapagno@bhsusa.com (confirmed by James, 14 December 2026). Miriam: 305.803.2323, mgilmore@bhsusa.com (confirmed by James, 14 December 2026), Se habla español. | The papagnoteam.com addresses are recorded and not shown, because the mailboxes do not exist yet. |
| OFFICE-01 | Both offices are listed: 7500 Red Road, Suite A, South Miami, FL 33143, and 40 South Pointe Drive, Suite 110, Miami Beach, FL 33139. | Read from bhsusa.com agent pages on 14 December 2026. Not yet in structured data. Closes D-40. |
| NMLS-01 | James's NMLS ID 461234 is shown beside his contact details. No mortgage company is named. | A test fails if a mortgage company name appears in the site. |

Open: D-43 Miriam's NMLS ID. D-44 the brokerage and licensing disclosure text, to come from Brown Harris Stevens. D-45 the official REALTOR® logo file from the National Association of REALTORS®, and confirmation of membership. D-46 individual portraits of James and Miriam.

## JPMP-DA-01 (14 December 2026)

Full account: `docs/sessions/DA-01-REPORT.md`.

| ID | Decision | Notes |
| --- | --- | --- |
| DA-01 | Advisor pages are `/james/` and `/miriam/`; the personal subdomains redirect to them. | Supersedes the planned `/our-story/...` profile routes. |
| DA-02 | The brokerage logo uses the supplied charcoal and white only. | Supersedes LOGO-01's navy and ivory. White is provisional. |
| DA-03 | The Miami Beach office shown is South Pointe, 40 South Pointe Drive, Suite 110. | Confirmed by James, 14 December 2026, over 1820 Bay Rd in the DA-01 package. |
| DA-04 | The approved brand statement is kept; "Two Perspectives. One Commitment." is not used. | Owner decision open. |
| DA-05 | Miriam's email is mgilmore@bhsusa.com. | Confirmed by James. |
| DA-06 | Advisor pages stay out of search and the sitemap until their content is approved. | `publicationState` in `content/agents.ts`. |

## CS-03 (14 December 2026)

Full account: `docs/sessions/CS-03-REPORT.md`.

| ID | Decision | Notes |
| --- | --- | --- |
| CS3-01 | The Sell page shows the owner-approved copy verbatim; a test compares it with the source both ways. | Two builder-instruction sentences are withheld and flagged. |
| CS3-02 | "barrier islands" is allowed once, in the approved Sell copy only. | Addendum I otherwise stands. |
| CS3-03 | Seller CTAs go to `/contact/`; form, routing and preselection are gated until a lead destination exists. | |
| CS3-04 | DA-01 is treated as accepted for preview on the strength of James's CS-03 authorization. | He was told it awaited acceptance and authorized CS-03 in reply. |

## Owner decisions, evening of 14 December 2026

| ID | Decision |
| --- | --- |
| OWN-01 | DA-01 accepted. |
| OWN-02 | CS-02 Buy page copy confirmed. |
| OWN-03 | The two builder-instruction sentences in the CS-03 copy stay off the page. |
| OWN-04 | FAQs on Buy and Sell become accordions (native details elements; first question open; all answers remain in the page source). |

## CS-04 and LC-01 (14 December 2026)

Full account: `docs/sessions/CS-04-REPORT.md`. Owner accepted CS-03 and the PC-00A plan and authorized the launch clearance build.

| ID | Decision | Notes |
| --- | --- | --- |
| CS4-01 | Advisor profiles live at `/our-story/james-papagno/` and `/our-story/miriam-papagno/`; `/james`, `/miriam` and the personal hosts redirect there. | Supersedes DA-01's `/james/` and `/miriam/` as page addresses. |
| CS4-02 | Our Story and both profiles are in review until James and Miriam approve their own narratives. | Noindex, out of the sitemap. |
| CS4-03 | A link to a page that is not built is hidden (`lib/routes.ts`). | Applies to CS-04 CTAs and to every menu. |
| LC-01 | Demonstration content is off unless `NEXT_PUBLIC_SHOW_DEMO=true`. | Example and sample listings, preview notes, placeholder captions, footer reminder. |
| LC-02 | `/properties/` and `/places/` are real index pages. | |

## Public launch (15 December 2026)

Instructed by James in conversation on 15 December 2026: "Yes we are good to go remove the sign in and allow search indexing". He reports Brown Harris Stevens approval.

| ID | Decision | Notes |
| --- | --- | --- |
| LAUNCH-01 | Search indexing is allowed in production: `SITE_INDEXABLE=true`, production environment only. | Previews stay noindex. Pages in review keep their own noindex: Our Story, both profiles, the area pages, legal pages. |
| LAUNCH-02 | Vercel sign-in is removed from the production site and kept on previews and deployment addresses. | Setting: `prod_deployment_urls_and_all_previews`. |
| LAUNCH-03 | papagnoteam.com, www, james, miriam, papagno.team and www.papagno.team are attached to the Vercel project. | DNS is entered by James at GoDaddy. Until it is, the public address is the Vercel production address. |

Known gaps at launch, accepted by the owner and tracked on the follow-up board: legal pages carry no approved text; the footer carries no brokerage disclosure text; Our Story narratives await approval; hero panels have no photographs; no enquiry form; no live listings.

Rollback: set Vercel Authentication back to all deployments and remove `SITE_INDEXABLE`, then redeploy.

## CS-05 (30 December 2026)

Full account: `docs/sessions/CS-05-REPORT.md`. Authorized by James on 16 December 2026 (Revision 2) and again in conversation on 30 December 2026 ("Yes go").

| ID | Decision | Notes |
| --- | --- | --- |
| CS5-01 | CS-04 preview acceptance is recorded: pull request 9 merged on 14 December 2026 at James's instruction. | Narrative approval by James and Miriam is still open; Our Story and both profiles stay noindex. |
| CS5-02 | Baseline and rollback reference for CS-05 is main at `434a13b` (pull request 10). | The package cites `4aa96bf`, which is one merge earlier. |
| CS5-03 | The landing page is an `advisoryPage` record and each pathway a `lifeTransition` record. No schema type is added. | Sanity is not connected; the records are typed local content. |
| CS5-04 | The six pages are in review: noindex and out of the sitemap, on every environment. | Production has been indexable since LAUNCH-01, so each page carries its own noindex. |
| CS5-05 | Sentences are the source's own. "Consider a, b and c" lists are shown as lists. Builder instructions and links with no verified destination are recorded as withheld. | A test compares every sentence and factor with the source. |
| CS5-06 | No Loan Studio link. No route or content by that name exists in this repository or Vercel project. | Open: where Loan Studio lives. |
| CS5-07 | No enquiry form, advisor chat or tracking on these pages. Every call to action goes to `/contact/`. | No lead destination exists yet. |
| OWN-05 | Owner instruction, 30 December 2026: "This is a local site, no Islanders reference at all for now." | `showIslanders` switch in `lib/release.ts`, off by default. Content records are kept. |
| OWN-06 | Owner instruction, 30 December 2026: domain is not to go live yet. | No DNS change. |
| OWN-07 | Owner instruction, 30 December 2026: bhsusa.com email addresses only; footer compliance content carried over from his other Brown Harris Stevens site without that site's name, wording or logo. | `compliance` in `lib/site.ts`, `tests/footer.test.ts`. Legal page text is still not supplied. |
| OWN-08 | Owner instruction, 30 December 2026, 11:38 Eastern: push CS-05 and the footer live. Merged to main with the repository still public. | R-2 (repository privacy) remains open. The seven Next Move pages are public and noindex. |

## JPMP-IDX-01 (31 Dec 2026)

| ID | Decision | Source |
|---|---|---|
| OWN-09 | Build the IDX with a separate loader in Vercel that holds the MLS key; review everything loaded, then select what goes live, with Miriam Papagno as the contact. No person or agent signs in to the MLS. | Owner, 30 and 31 Dec 2026 |
| OWN-10 | First load: all homes for sale in zip 33176, plus Pinecrest and Palmetto Bay, limit 250. | Owner, 30 Dec 2026 |
| IDX-01 | One feed only (Miami through Bridge). | Build |
| IDX-02 | The Bridge licence agreement is recorded by the owner when loading is switched on. | Build |
| IDX-03 | MLS permissions start closed until the MLS's answer for this site is on file. | Build |
| IDX-04 | Over the limit, every 33176 home is kept first, then the newest by on-market date. Proposed 31 Dec 2026; the owner said go without changing it. | Build |
| OWN-11 | Load rentals, land and 2-4 family as well as homes for sale, and add Kendall. A "recently closed" section of Miriam Papagno's own deals from the last 6 months is wanted; not built yet. | Owner, 1 Jan 2027 |
| IDX-05 | Kendall is defined by zip codes 33173, 33183 and 33186 (33176 is its own area; West Kendall left out). Proposed 1 Jan 2027; awaiting the owner's confirmation. | Build |
| IDX-06 | The limit starts at 750 so the first load finishes inside the job's time limit; raised after the first run is timed. | Build |
| IDX-07 | The database definition files were edited in place for this change because no hosted database had been created from them. From the first Neon setup onward, only new files are added. | Build |
