# JPMP — Domain, dual-agent architecture & brokerage integration
Session JPMP-DA-01 | Owner-approved domain direction | December 14, 2026

## 1. Change control
Integrate into the existing JPMP repository and Vercel project. Do not rebuild the site, replace the JPMP identity, or create separate repositories for James and Miriam. The owner reports that the loan build section has just been completed. Treat that section and every previously approved CS-series deliverable as regression-protected. Inspect current branch, commit, routes, design tokens, data sources, existing disclosures and tests; record baseline. If a newer session conflicts with this addendum, report the conflict before modifying it. Use a dedicated branch and preview deployment. No production DNS or release until owner approval.

## 2. Domain and routing
Primary public origin: https://papagnoteam.com. Consumer brand: James & Miriam Papagno (retain JPMP visual identity). Proposed tagline: Two Perspectives. One Commitment. Preserve existing approved tagline if different; flag for owner decision.

- www.papagnoteam.com → https://papagnoteam.com (permanent redirect).
- james.papagnoteam.com → https://papagnoteam.com/james.
- miriam.papagnoteam.com → https://papagnoteam.com/miriam.
- Personal subdomains are marketing entrances, not separately indexed sites. Preserve UTM/query parameters; use a fixed trusted redirect target, avoid redirect loops, and map only known routes. Reuse existing agent routes if already established, or document migration and permanent redirects before changing them.
- Configure Vercel domains and registrar DNS only after domain ownership and current records are confirmed. Use Vercel's actual assigned DNS records, not guessed values. Preserve MX/TXT and email verification records. Validate TLS for all hosts. Do not provision mailboxes without approval.
- Keep preview environments protected/noindex. Production sitemap and canonical tags use only the apex domain; enable indexing only at approved launch. Verify Search Console domain ownership and submit sitemap after launch.

## 3. Brokerage brand placement
Use supplied Brown Harris Stevens stacked wordmark. Preferred initial asset is the charcoal transparent PNG on light background; use the white variant only on dark backgrounds and only after brand approval. Preserve aspect ratio, clear space, and legibility. Do not stretch, redraw, or arbitrarily recolor the wordmark. Match surrounding containers and typography to existing JPMP design tokens; the actual palette must be read from the repo. Request official vector artwork and usage guidelines for final production.

Header: include brokerage identity in visible desktop and mobile header treatment, not merely a tiny footer logo. Footer: brokerage wordmark, registered brokerage name (verify exact legal wording), both offices and external brokerage links. On agent pages, contact pages, listing pages, and real estate advertising surfaces, display the brokerage identity as required by applicable law and brokerage policies. Obtain broker approval for team name, sizing, placement and disclosures. Do not imply Papagno Team is an independent brokerage. Do not imply BHS offers or endorses separate lending services.

## 4. Office data — owner-supplied
South Miami office: 7500 Red Rd, Ste A, South Miami, FL 33143; +1 305 662 9975; https://www.bhsusa.com/. Miami Beach office: 1820 Bay Rd, Miami Beach, FL 33139; https://bhsmiami.com/. No Miami Beach telephone was supplied: omit it until verified. Do not reuse the South Miami number as the Miami Beach number. Verify both addresses and agent office affiliations with brokerage before publishing; identify these as brokerage offices, not independently owned team locations. Do not assign a primary office without owner confirmation.

Create shared office records and render on contact page and site footer, with responsive address cards, accessible telephone link where provided, external website links and optional directions links generated from exact addresses. No screenshot-based text. Reuse records on agent pages where appropriate. No invented hours, suite numbers or email addresses.

## 5. Individual experiences
Create or enhance /james and /miriam with agent-specific biography, photo, verified credentials, service areas, relevant listings, authored articles, contact CTA, appointment link and team navigation. James: real estate, investments, waterfront/second homes, land, construction and mortgage education; retain approved lending pages and clearly separate regulated lending identity from brokerage services. Miriam: residential buying/selling, relocation, lifestyle and community guidance as proposed categories only; confirm her actual specialties and content before release. No fabricated credentials, testimonials, transactions, emails or calendar URLs.

Use one shared source of truth for listings, community guides, market intelligence, tools, media and editorial content; do not clone these under agent URLs. Maintain approved geographic hierarchy including South Florida, Florida Keys and Gulf Coast/barrier islands (Sanibel, Captiva, North Captiva, Useppa where actually served).

## 6. Search and answer engine architecture
Update centralized site origin, metadata, Open Graph, sitemap, robots, internal links, canonical URLs and structured data. Establish stable identifiers for team, James, Miriam, website and verified brokerage affiliation. Use appropriate Organization/Person/ProfilePage/Article/BreadcrumbList schema; only use business/location schema where actual affiliation and entity details are verified. Do not claim ownership of brokerage offices or create duplicate Google Business Profiles. Match structured data to visible content. Add unique titles and descriptive copy to personal pages, author attribution, review dates and relevant contextual links. Use genuine expertise and primary sources; no ranking guarantees, fabricated reviews or mass-generated thin pages.

## 7. Analytics and lead routing
One GA4 implementation, subject to consent requirements. Capture entry host or campaign attribution if supported without compromising privacy; persist UTM parameters on redirects and capture agent selection in forms. Team inquiries remain shared; James/Miriam inquiries route to respective verified destinations. Preserve existing CRM and Klaviyo wiring; plan distinct agent/team segments and consent controls. Do not send test leads into live campaigns without explicit approval. Do not collect sensitive financial information through general real estate forms.

## 8. QA and acceptance gate
Return current commit and preview URL, changed file list, route map, desktop/mobile screenshots, logo placement and office cards, schema validation output, redirect test results, canonical/sitemap checks and a regression report for the just-completed loan build. Confirm no broken navigation, missing disclosures, duplicated indexing, inaccessible logos/links or unexpected live lead traffic. Compare performance and accessibility against baseline. Verify that brokerage branding and lending disclosures remain distinct. Record all missing data and approvals. Provide DNS checklist and rollback commit. Stop at preview/QA approval; no production changes, DNS edits or indexing switch until authorized.
