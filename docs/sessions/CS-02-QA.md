# Acceptance and release gate
- Confirm CS-01 accepted, latest branch/commit and rollback baseline; scope only /buy/ and necessary shared content contracts.
- Build, lint, typecheck and existing tests pass; add content schema validation, route and link checks, regression checks for home, property feeds and calculators.
- Verify one H1, logical headings, unique metadata, canonical policy, server-rendered buyer text, crawlable links, accurate structured data, no fabricated credentials or reviews. No FAQ rich-result promise.
- Test desktop/tablet/mobile (1440, 768, 390 px), keyboard, focus, contrast, reduced motion, screen reader labels, no horizontal overflow. Report lab LCP/CLS and interaction tests; field CWV not established by lab. Target LCP <=2.5s, INP <=200ms, CLS <=0.1 at field p75 when available.
- Test calculator links, CTA, contact fallback, approved picks empty state, no fabricated inventory. Verify geographic links and separate feeds.
- Confirm Sanity schema/query/draft behavior or document local fallback and migration; test Base44 context if connected, otherwise mark pending. No lead submission without consent.
- Verify protected preview and noindex; no production promotion. Return commit, preview URL, screenshots, test evidence, route changes, CMS/AI status, missing media/permissions and GO/REVISE/NO-GO. Stop before CS-03.
