# Sanity: status, content ownership and migration

Status on 13 December 2026: **not connected.** No Sanity project, dataset or API token exists,
and the `sanity` package is not installed. Addendum H, section 5 covers this case: structured
local content with stable identifiers and a documented migration.

## Who owns what

| Content | Owner today | Owner after Sanity is connected |
| --- | --- | --- |
| Homepage copy, eight chapters | `content/home.ts` | `homepage` document |
| Six disciplines | `content/perspective360.json` | `discipline` documents |
| Why Buy With Us copy (in review) | `content/buy.ts` | `advisoryPage` document `advisory-buy` |
| Buyer page metadata | `content/seo/buy.json` | `advisory-buy.seo` |
| Homepage metadata | `content/seo/home.json` | `homepage.seo` |
| Navigation | `content/navigation.ts` | `navigation` document |
| Places and island names | `lib/places.ts` | `communityGuide` documents |
| Names, brokerage, contact | `lib/site.ts` | `siteSettings` document |
| Property picks, walkthroughs | none yet | `propertyPick`, `propertyWalkthrough` |
| Listing price and status | each area's listing source | unchanged: never copied into Sanity |
| Curated property research | Airtable | unchanged |
| Photographs and films | Cloudinary | unchanged, referenced by `mediaReference` |

There is one editorial source per item. No React component holds editorial copy.

## Schema foundation

`sanity/schemaTypes.ts` defines seventeen types as plain Sanity schema objects:
`siteSettings`, `navigation`, `homepage`, `advisoryPage`, `discipline`, `teamMember`,
`lifeTransition`, `communityGuide`, `propertyPick`, `propertyWalkthrough`, `article`,
`caseStudy`, `faq`, `mediaReference`, `callToAction`, `seoMetadata`, `emailEdition`.

Every document carries `publicationState` (draft, in review, approved, published),
`approvedBy`, `lastReviewed` and `aiKnowledgeEligible`.

## Migration steps

1. James creates the Sanity project and a `production` dataset, and adds a read token to Vercel
   as `SANITY_API_READ_TOKEN` with `SANITY_PROJECT_ID` and `SANITY_DATASET`.
2. Install `sanity` and `next-sanity`, and mount the Studio with `sanity/schemaTypes.ts`.
3. Import each local record as a document, keeping its `_id` (`homepage`, `navigation`) and each
   array item's `_key`.
4. Replace the imports in `app/(site)/page.tsx` with a typed query that returns the same shape
   as `content/types.ts`. Components do not change.
5. Compare the rendered homepage before and after. Then delete `content/home.ts`,
   `content/navigation.ts`, `content/perspective360.json` and `content/seo/home.json`, so there
   is no competing source.
6. Turn on draft preview and the approval workflow before anyone edits published content.

## CS-02 addition

`advisoryPage` now carries the CS-02 content contract: `canonicalPath`, `hero`,
`disciplineElaborations` (a reference to a shared discipline plus page-specific wording),
ordered `sections` with a stable key and a typed variant, `authors`, `sources` and `reviewedAt`.
`content/buy.ts` is a temporary local fallback with the stable ID `advisory-buy`. It is deleted
when the Sanity document exists. Draft preview, signed revalidation and a published-only public
query are not built, because there is no Sanity project to build them against.

## CS-05: Your Next Move

`content/nextMove.ts` holds one `advisoryPage` record (`advisory-next-move`) and six `lifeTransition` records (`life-transition-<slug>`). On migration each becomes a Sanity document with the same ID and the file is deleted. Field map for `lifeTransition`: `title`, `slug`, `directAnswer` to `summary`, `decisionFactors`, `options`, `relatedTools` (calculator slugs), `faqs` (as `faq` references), `sources`, `seo` from `content/seo/next-move.json`, `publicationState`. `local`, `factorsNote`, `related`, `cta`, `authors` and `withheld` have no field on the current `lifeTransition` type; adding them is a schema change that needs approval. Nothing here is live in Sanity.
