# Design tokens, motion system and component plan — JPMP-WEB-001

Governing documents: Master Charter v1.0 and v1.1, Addendum C. Layout reference: `02-homepage-final` (an AI-generated concept, used for structure only). All values live in `app/globals.css`.

## Tokens

| Group | Tokens | Notes |
| --- | --- | --- |
| Colour | `--navy #10232E`, `--espresso #382C21`, `--bronze #A17B46`, `--sand #DED3C3`, `--ivory #F4F0E9`, `--white #FFFFFF`, `--paper #FBF9F5` | Proposed palette, pending Brown Harris Stevens approval |
| Type families | `--serif` Cormorant Garamond, `--sans` Jost | Self-hosted, two weights each |
| Type scale | `--display-1` to `--display-3` (fluid), `--text-lg`, `--text-base`, `--text-sm`, `--text-xs` | Serif for headlines; sans for navigation, body and specifications |
| Spacing | `--s-1` to `--s-8` in steps of 8; `--section` fluid 64 to 136 | |
| Grid | `--wide` 1280, `--measure` 720, `--gutter` 24 (20 on mobile) | Asymmetric 5/7 and 7/5 splits on desktop |
| Image ratios | `--ratio-hero` 16:9, `--ratio-wide` 3:2, `--ratio-portrait` 4:5, `--ratio-card` 3:4 | |
| Borders | `--rule` hairline, `--radius` 0 | Square corners throughout; no rounded containers |
| Buttons | `--control` 48 high; solid, ghost and on-dark variants | Navy or ivory fills only |
| Motion | `--dur-1` 160ms, `--dur-2` 320ms, `--dur-3` 640ms, `--dur-4` 960ms; `--ease-out`, `--ease-in-out`; `--stagger` 80ms | |
| Breakpoints | Mobile below 768; tablet 768 to 1023; desktop 1024 and up; wide 1280 and up | |

### Bronze

Bronze `#A17B46` fails WCAG AA for normal-size text on every other token (3.4:1 on ivory, 2.6:1 on sand, 4.2:1 on navy, 3.5:1 on espresso, 3.9:1 under white text). The concept boards use it for filled buttons with white labels; that combination is not used. Bronze appears only as rules, hairlines and the placeholder horizon line.

## Motion system

**Decision: no animation library.** Motion for React and GSAP were both considered. Every effect this stage needs is covered by CSS transitions, CSS scroll-driven animation and one IntersectionObserver, at a cost of about 1 KB of script. A library is justified only if a later stage needs timeline sequencing or pinned scroll scenes that CSS cannot express; if so, one library, loaded only on the pages that use it.

| Pattern | How | Where |
| --- | --- | --- |
| Entrance | `.rise`: CSS keyframes, staggered by `--i` | Hero eyebrow, headline, text, actions |
| Text reveal | `data-reveal`: fade and 20px rise when 8% in view | Section headings, rows, list items |
| Image mask reveal | `data-reveal="mask"`: children unclip from the top | Portrait, gateways, journal lead, closing photo |
| Parallax | `.parallax`: CSS `animation-timeline: view()`, 5% drift | Hero and Islanders Home media |
| Controlled scale | 1.05 to 1.06 over 1.6s on hover or keyboard focus | Buy and Sell panels, gateways, place cards, menu features |
| Sticky storytelling | `position: sticky` portrait beside the scrolling narrative | Why James & Miriam, desktop only |
| Horizontal discovery | Native scroll with scroll snapping and two buttons | Signature Places |
| Navigation | Transparent over the hero; compact solid bar after 72px | Header |

Rules the system enforces:

- Scrolling is never hijacked. Every effect reads scroll position; none controls it.
- Nothing waits on an animation. Content is in the server-rendered HTML and visible by default.
- `data-reveal` elements are hidden only after the observer script has run, and anything already on screen is shown at once, so a script failure leaves the page fully readable.
- `prefers-reduced-motion: reduce` turns the whole system off: no hidden elements, no transitions, no parallax.
- Parallax is a progressive enhancement. Browsers without scroll-driven animation show a still image.

## Component plan

| Component | File | Type | Status |
| --- | --- | --- | --- |
| Header with mega menu and mobile sheet | `components/Header.tsx` | Client | Built |
| Motion observer | `components/Motion.tsx` | Client | Built |
| Photography placeholder | `components/Slot.tsx` | Server | Built |
| Couple photograph with fallback | `components/CouplePhoto.tsx` | Server | Built |
| Signature Places gallery | `components/PlacesGallery.tsx` | Client | Built |
| Holding page | `components/Holding.tsx` | Server | Built |
| Footer | `components/Footer.tsx` | Server | Built (stage 01A) |
| Calculator | `components/Calculator.tsx` | Client | Built (stage 06B) |
| Homepage sections 01 to 09 | `app/(site)/page.tsx`, `app/home.css` | Server | Built |
| Cloudinary image | to come | Server | Stage B follow-up: replaces `Slot` and local files once assets are cleared |
| Sticky process (five-stage selling) | to come | Client | Stage D |
| Property card, gallery, map split | to come | Mixed | Stage E |
| Island comparison, destination chapters, discovery map | to come | Mixed | Stage F |
| Case study story card, article card | to come | Server | Stage G |
| Perspective panel | to come | Client | Stage H |

Server components are the default. The four client components exist only where interaction requires them.

## Tailwind CSS

Addendum C lists Tailwind CSS in the stack. The foundation was built on plain CSS with custom properties, and this stage continues that. Moving to Tailwind is a mechanical migration with no visitor-facing change; it is logged as decision D-21 so it is chosen deliberately rather than by default.
