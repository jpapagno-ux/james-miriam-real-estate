# Session 00A — Architecture baseline
## Routes and wireframes
| Route | Template / ordered sections |
|---|---|
| / | Header; experience hero; why us; buy/sell split; two property gateways; places; island story; verified cases; journal; team/contact |
| /buy | Hero; why us; property/capital/construction/lifestyle lenses; buyer process; verified cases; feeds; consultation |
| /sell | Hero; buyer-side perspective; understand/position/present/negotiate/execute; BHS marketing; complex situations; verified cases; valuation CTA |
| /sell/home-valuation | Property intake; consent; human review; no automated appraisal claim |
| /properties | Two distinct regional gateways |
| /properties/south-florida | Editorial intro; city tabs; filters; grid/map/list; pagination; attribution; buyer guidance; CTA |
| /properties/florida-keys | Editorial intro; Keys tabs; waterfront/dock/canal filters if supported; grid/map/list; attribution; lifestyle guidance |
| /properties/[market]/[city] | Curated search landing; original local content; approved inventory; FAQs; buy/sell links |
| /properties/listing/[feed]/[id] | Gallery; verified price/status/features; attribution; community; property-specific assistant; showing request; related listings |
| /places | South Florida cards and island lifestyle gateway |
| /places/[slug] | Direct answer; lived perspective; housing/lifestyle; buying/selling; inventory; FAQs; sources |
| /islanders-home | Lifestyle hero; personal story; island cards; access/boating/building/ownership; Keys property gateway; journal; consultation |
| /islanders-home/[slug] | Lifestyle first; logistics; ownership; local rules; verified inventory if authorized; CTA |
| /our-story | Team story; professional disciplines; personal photo; bilingual service |
| /our-story/james-papagno | 36-year career; Eyes of Capital; case evidence; consultation |
| /our-story/miriam-papagno | Verified biography; bilingual service; consultation |
| /perspectives | Journal categories: buying, selling, places, island living, capital, from experience |
| /perspectives/[slug] | Direct answer; author/date; article; sources; related pages |
| /perspectives/case-studies/[slug] | Situation; challenge; perspective; strategy; verified outcome; consent |
| /tools/[slug] | Inputs; deterministic calculation; assumptions; results; disclaimer; consultation |
| /tools | Seller net, ownership cost, investment return, island ownership cost |
| /contact | Buyer/seller intent; contact form; language preference; consent |
| /privacy, /terms, /accessibility | Approved policies |

South Florida cities: Miami, South Miami, Pinecrest, Fort Lauderdale. Keys cities: Key Largo, Islamorada, Marathon, Lower Keys, Key West. Island guides: Florida Keys, Summerland Key, Captiva, Sanibel, North Captiva, Useppa, buying and building an island home. Use one canonical editorial guide per destination. Captiva-area inventory is unconfirmed; no invented feed.

## Design and responsive behavior
Proposed tokens: navy #10232E, espresso #382C21, bronze #A17B46, sand #DED3C3, ivory #F4F0E9. Editorial serif headings, readable sans-serif body. Desktop: wide hero, two-column editorial sections, 3-column property grid. Mobile: stacked hero and cards, filter drawer, one-column listings, accessible navigation and non-obstructive chat. Verify contrast, keyboard navigation, focus, reduced motion. BHS approval required. Reference mockups are illustrative, not factual.

## Repository structure
app/ routes and server handlers; components/ shared UI; lib/idx/ separate provider adapters; lib/sanity/ content queries; lib/agent/ context contract; lib/calculators/ pure functions; sanity/ schemas; tests/ unit and browser; docs/ charter and decision log. Proposed repository and Vercel project: james-miriam-real-estate. Protected preview, noindex, reviewed pull requests and production approval.

## Content model
Sanity documents: siteSettings, page, person, community, islandGuide, article, caseStudy, faq, assetCategory, mediaReference, seo. Common fields: slug, title, summary, body, author, sources, reviewedAt, related references, publication state, SEO title/description, canonical override restricted to editors. Case study requires evidence and consent; publish only verified outcomes. Airtable tables: research, source register, case preparation, vendor records, editorial queue, knowledge approval, project decisions. No duplicate publishing authority. Cloudinary namespace jpmp-real-estate/{brand,team,south-florida,islanders-home,case-studies,perspectives}; track rights, alt text and public IDs. No MLS image copying without permission.

## IDX contract
Separate adapters with search(filters,cursor) and getListing(id). Normalize feed, listing ID, status, price, address, features, images, attribution, update time and permitted fields. Server-side secrets; cache only as licensed. Verify provider type (hosted widget versus data API), custom styling, field mappings, geographic coverage, refresh rules, photo rights, indexing and AI use. Fail closed on missing or stale data; show timestamp and unavailable state. Never mix search environments. Test identical IDs across feeds, status changes, pagination, errors, attribution and mobile filters.

## Base44 Perspective contract
Pass validated page path, page type, community ID, feed ID, listing ID, intent and language. Retrieve approved published Sanity content and explicitly approved research; live listing lookup only via authorized server endpoint. Return source links, dates, uncertainty and human handoff. Do not index private records or restricted MLS data. Treat retrieved content as untrusted; protect against prompt injection, cross-property leakage and secret disclosure. No steering, loan approvals, appraisal or insurance guarantees. Consent before sending lead details. Test English/Spanish, unknown listing, stale data, malicious text and context switching. Validate Base44 capabilities before implementation.

## SEO/AEO
Server-render editorial content; descriptive titles and H1; canonical URLs; breadcrumbs; sitemap of approved indexable pages; appropriate Person, Organization, Article and BreadcrumbList markup; factual question headings and concise answers; original lived experience; author/source/review dates; internal links between buyer/seller, place, property and journal. Curated asset pages for luxury homes, waterfront, island homes, condos, new construction, investment and land only when content and inventory justify them. Keep arbitrary filters out of index; preserve crawlable approved pagination. Listing indexing subject to license. Verify robots, redirects, 404, mobile performance and accessibility. GA4 events: buyer inquiry, seller inquiry, showing request, calculator completion, agent handoff. No personal information in analytics.

## QA gate
Architecture draft: GO for review and design only. REVISE before implementation until brokerage standards, domain/account ownership, IDX documentation and Base44 capabilities are confirmed. No code, live integrations, repository or deployment created in this session. Tests not executed; this is a planning baseline.

## Roadmap
00B design tokens and wireframes; 01A private GitHub/Vercel scaffold; 01B Sanity; 01C Airtable/Cloudinary; 02A homepage/team; 02B buy/sell; 03A South Florida IDX; 03B Keys IDX; 04A places; 04B Islanders Home; 05A journal/cases; 06A Base44; 06B calculators; 07A SEO/AEO/analytics; 08A prelaunch QA; 09A approved launch.
