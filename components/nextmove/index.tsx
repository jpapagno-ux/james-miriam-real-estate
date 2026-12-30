import Link from "next/link";
import type { Discipline, GatedCta, LifeTransition, NextMoveLabels, NextMoveLanding, Pathway } from "@/content/types";
import { isBuilt } from "@/lib/routes";

// Sections for Your Next Move (CS-05). Each receives its content as a prop from
// content/nextMove.ts. No editorial copy lives here.

// One line drawing per pathway, so each card reads differently at a glance. Decorative.
const marks: Record<string, React.ReactNode> = {
  // A large room and a small one.
  "more-space-less-house": (
    <>
      <rect x="6" y="14" width="30" height="30" />
      <rect x="42" y="30" width="14" height="14" />
    </>
  ),
  // Two homes under one roofline.
  "living-together": (
    <>
      <path d="M6 30 L22 14 L38 30 V46 H6 Z" />
      <path d="M26 30 L42 14 L58 30 V46 H26" />
    </>
  ),
  // A horizon with the sun above it.
  "lifestyle-and-relocation": (
    <>
      <circle cx="32" cy="24" r="9" />
      <path d="M4 40 H60 M12 48 H52" />
    </>
  ),
  // A door standing open.
  "new-beginnings": (
    <>
      <rect x="18" y="8" width="28" height="44" />
      <path d="M46 8 L58 14 V52 L46 52" />
    </>
  ),
  // A key.
  "estate-and-inherited-property": (
    <>
      <circle cx="18" cy="30" r="10" />
      <path d="M28 30 H58 M48 30 V40 M56 30 V38" />
    </>
  ),
  // One road, three directions.
  "equity-build-or-renovate": <path d="M32 54 V34 M32 34 L12 12 M32 34 V8 M32 34 L52 12" />,
};

export function PathwayGrid({ label, pathways }: { label: string; pathways: Pathway[] }) {
  return (
    <section className="section nm-paths" aria-labelledby="nm-paths-title">
      <div className="wrap">
        <h2 id="nm-paths-title" className="eyebrow ruled" data-reveal>
          {label}
        </h2>
        <ul className="nm-grid">
          {pathways.map((p, i) => (
            <li key={p._key} className={`nm-card nm-card-${i + 1}`} data-reveal>
              <Link href={`/next-move/${p.slug}/`}>
                <svg className="nm-mark" viewBox="0 0 64 60" aria-hidden="true" focusable="false">
                  {marks[p.slug]}
                </svg>
                <span className="nm-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <span className="nm-go" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Links({ items, className = "arrow-link" }: { items: GatedCta[]; className?: string }) {
  const built = items.filter((l) => isBuilt(l.href));
  if (built.length === 0) return null;
  return (
    <ul className="nm-links">
      {built.map((l) => (
        <li key={l._key}>
          <Link href={l.href!} className={className}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* The six disciplines by name, from the one shared record, with links to the pages that
   explain them. The buyer and seller explanations stay on Home, Buy and Sell. */
export function PerspectiveContext({ content, disciplines }: { content: NextMoveLanding["perspective"]; disciplines: Discipline[] }) {
  return (
    <section className="section alt nm-360" aria-labelledby="nm-360-title">
      <div className="wrap nm-360-inner">
        <h2 id="nm-360-title" data-reveal>
          {content.heading}
        </h2>
        <div>
          <ol className="nm-360-list">
            {disciplines.map((d, i) => (
              <li key={d.id} data-reveal>
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                {d.label}
              </li>
            ))}
          </ol>
          <Links items={content.links} />
        </div>
      </div>
    </section>
  );
}

/* Decision factors, options and tradeoffs, and local questions for one pathway. */
export function TransitionBody({ content, labels }: { content: LifeTransition; labels: NextMoveLabels }) {
  return (
    <section className="section nm-body">
      <div className="wrap nm-body-grid">
        <div className="nm-factors" data-reveal>
          <h2>{labels.factors}</h2>
          <ul>
            {content.decisionFactors.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {content.factorsNote ? <p className="nm-note">{content.factorsNote}</p> : null}
        </div>
        <div className="nm-prose">
          <div data-reveal>
            <h2>{labels.options}</h2>
            {content.options.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {content.local.length > 0 ? (
            <div data-reveal>
              <h2>{labels.local}</h2>
              {content.local.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          ) : null}
          {content.related.some((l) => isBuilt(l.href)) ? (
            <div data-reveal>
              <h2>{labels.related}</h2>
              <Links items={content.related} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* Who wrote it and, once the owner has reviewed it, when. */
export function Byline({ label, authors, brokerage, reviewedAt }: { label: string; authors: string[]; brokerage: string; reviewedAt: string | null }) {
  return (
    <p className="nm-byline wrap">
      {label} {authors.join(" & ")}, {brokerage}
      {reviewedAt ? (
        <>
          {" · "}
          <time dateTime={reviewedAt}>{new Date(`${reviewedAt}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time>
        </>
      ) : null}
    </p>
  );
}

/* The other five pathways, at the foot of each pathway page. */
export function OtherPathways({ label, pathways, current }: { label: string; pathways: Pathway[]; current: string }) {
  return (
    <nav className="section nm-others" aria-label={label}>
      <div className="wrap">
        <p className="eyebrow ruled">{label}</p>
        <ul>
          {pathways
            .filter((p) => p.slug !== current)
            .map((p) => (
              <li key={p._key}>
                <Link href={`/next-move/${p.slug}/`} className="arrow-link">
                  {p.title}
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </nav>
  );
}
