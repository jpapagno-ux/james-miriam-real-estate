import Link from "next/link";
import type { AdvisorySell, TextBlock } from "@/content/types";
import { regions } from "@/lib/places";

// Sections used by the Sell page (CS-03). They hold no copy and reuse the advisory styles
// from CS-02. CapitalView, FaqList, EditorialHero and PersonalConsultation are reused as built.

export function EditorialBand({ content, tone = "paper", children }: { content: TextBlock; tone?: "paper" | "ivory"; children?: React.ReactNode }) {
  const id = `${content._key}-title`;
  return (
    <section className={`section band sell-band sell-${tone}`} aria-labelledby={id}>
      <div className="wrap band-inner">
        <h2 id={id} data-reveal>
          {content.heading}
        </h2>
        <div>
          {content.body.map((p) => (
            <p key={p} data-reveal>
              {p}
            </p>
          ))}
          {children}
        </div>
      </div>
    </section>
  );
}

export function PreparationOptions({ content }: { content: AdvisorySell["preparation"] }) {
  return (
    <section className="section sell-options" aria-labelledby="preparation-title">
      <div className="wrap">
        <h2 id="preparation-title" data-reveal>
          {content.heading}
        </h2>
        <ul className="sell-cards">
          {content.items.map((item) => (
            <li key={item._key} data-reveal>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </li>
          ))}
        </ul>
        <p className="notice" data-reveal>
          {content.note}
        </p>
      </div>
    </section>
  );
}

// Links only to region guides that exist on the site. Labels are the guides' own names.
export function PublishedGuides() {
  return (
    <ul className="sell-guides" data-reveal>
      {regions.map((r) => (
        <li key={r.slug}>
          <Link href={`/places/${r.slug}/`} className="arrow-link">
            {r.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SellingProcess({ content }: { content: AdvisorySell["process"] }) {
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="wrap">
        <h2 id="process-title" data-reveal>
          {content.heading}
        </h2>
        <ol className="process-steps">
          {content.steps.map((s, i) => (
            <li key={s._key} data-reveal>
              <span className="process-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.title}</h3>
              <p>{s.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SecondaryCta({ cta }: { cta: AdvisorySell["consultation"]["secondary"] }) {
  return (
    <div className="sell-secondary">
      <div className="wrap">
        <Link href={cta.href} className="arrow-link">
          {cta.label}
        </Link>
      </div>
    </div>
  );
}
