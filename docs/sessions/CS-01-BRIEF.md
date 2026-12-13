JPMP-WEB-001

CS-01 — HOMEPAGE CONTENT & ARCHITECTURE IMPLEMENTATION

GOVERNING DOCUMENTS

Master Project Charter V1.1

Addendum C — Premium Design & Digital Experience

Addendum E — Content-First Development

Addendum F — Your Next Move

Addendum G — Brand Consolidation & Sitemap V2.0

Where earlier instructions conflict with Addendum G, the consolidated architecture takes precedence.

EXISTING PROJECT

Continue the existing repository:

jpapagno-ux/james-miriam-real-estate

Vercel project:

james-miriam-real-estate

Last reviewed preview commit:

e47e591

Verify the latest repository and deployment state before modifying files.

Do not restart the website or create a new repository.

SESSION OBJECTIVE

Complete the homepage content and architecture using the consolidated 360° Perspective strategy.

This is a content-first implementation session.

Do not delay development while awaiting final photography.

STEP 1 — BASELINE REVIEW

Inspect the current repository.

Identify:

* Existing homepage components
* Existing navigation
* Existing route registry
* Design tokens
* Motion components
* Sanity integration status
* Existing property components
* Existing calculator components
* Base44 integration status

Preserve working functionality.

STEP 2 — NAVIGATION

Implement the consolidated primary navigation:

BUY
SELL
NEXT MOVE
PROPERTIES
PLACES
OUR STORY

Persistent CTA:

LET’S TALK

Keep Perspectives and Tools of the Trade accessible through contextual navigation and the footer.

Feature The Islanders Home prominently within the Places menu.

Preserve existing geographic routes.

STEP 3 — HOMEPAGE

Consolidate the homepage into eight editorial chapters:

01 — Experience Changes Your Perspective

02 — The 360° Perspective, including Why Buy and Why Sell

03 — What’s Your Next Move?

04 — Worth a Closer Look, including Jim & Miriam’s Picks and Walk With Us

05 — Find Your Place

06 — The Islanders Home

07 — Perspectives

08 — Let’s Talk About What’s Next

Use the accompanying approved homepage copy as the editorial source.

STEP 4 — REUSABLE COMPONENTS

Create or adapt:

* EditorialHero
* Perspective360
* BuySellPathways
* NextMovePreview
* PropertyPicks
* WalkWithUsPreview
* GeographicGateway
* IslandersHomeFeature
* PerspectivesPreview
* PersonalConsultation

Reuse existing components wherever practical.

Do not duplicate equivalent components.

STEP 5 — THE 360° PERSPECTIVE

Implement six disciplines:

Real Estate
Capital
Construction
Development
Asset Strategy
Lifestyle

Create an accessible buyer/seller selector explaining how each discipline benefits the visitor.

Use semantic HTML and ensure the content remains available without animation.

STEP 6 — PROPERTY EDITORIAL FEATURES

Prepare homepage components for:

Jim’s Pick
Miriam’s Pick
Our Pick
Walk With Us

Do not publish invented recommendations or imply that a property has been personally visited.

Use clearly marked private preview placeholders until actual selections and approved media are available.

STEP 7 — SANITY

Prepare or update the homepage content schema.

Support reusable editorial sections, property references, media references, publication status, SEO metadata and related content.

Do not introduce a second competing content source.

STEP 8 — BASE44

Prepare a homepage context record for the existing J&M Property Advisor.

Include:

* Brand narrative
* Professional disciplines
* Geographic service areas
* Buyer and seller pathways
* Your Next Move
* The Islanders Home
* Human consultation pathways

Do not create a new AI application.

STEP 9 — DESIGN

Retain the established luxury editorial palette and typography.

Use the supplied visual references.

Implement responsive layouts and proportioned media placeholders.

Keep motion restrained and accessible.

Do not spend this session sourcing or generating photography.

STEP 10 — SEO AND AEO

Implement the approved homepage metadata.

Maintain one H1 and a logical heading hierarchy.

Preserve crawlable editorial content and internal links.

Keep preview indexing restrictions in place.

ACCEPTANCE CRITERIA

* All eight homepage chapters implemented.
* Approved content displayed.
* Consolidated navigation functional.
* Desktop and mobile layouts complete.
* Existing calculators preserved.
* Existing property routes preserved.
* No fabricated listing information.
* No broken navigation.
* No new security or accessibility regressions.
* Sanity content ownership documented.
* Base44 homepage context prepared.

SESSION DELIVERABLES

Return:

1. Updated Vercel preview URL.
2. GitHub commit reference.
3. Desktop homepage screenshot.
4. Mobile homepage screenshot.
5. Component inventory.
6. Route-change register.
7. Sanity implementation status.
8. Base44 context status.
9. Remaining content and media requirements.
10. QA findings and GO / REVISE / NO-GO recommendation.

Do not promote to production.

Do not proceed to CS-02 without approval.

END OF CS-01