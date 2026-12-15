import Link from "next/link";
import { showDemo } from "@/lib/release";
import type { AdvisoryBuy, Discipline, Faq } from "@/content/types";
import { Slot } from "@/components/Slot";

// Sections for advisory pages (Buy now, Sell and Our Story later). Each receives content
// as a prop from content/, the record that becomes a Sanity advisoryPage document.

/* The six disciplines, one at a time on a wide screen, all stacked on a phone.
   The selector is radio buttons and CSS: keyboard-operable, no JavaScript, and every
   explanation is always in the page. A browser without :has() shows them all. */
export function DisciplineExplorer({
  content,
  disciplines,
  audience,
}: {
  content: AdvisoryBuy["perspective"];
  disciplines: Discipline[];
  audience: "buyer" | "seller";
}) {
  return (
    <section className="section explorer" aria-labelledby="explorer-title">
      <div className="wrap">
        <div className="explorer-head">
          <p className="eyebrow ruled" data-reveal>
            {content.eyebrow}
          </p>
          <h2 id="explorer-title" data-reveal>
            {content.heading}
          </h2>
          <p className="lede" data-reveal>
            {content.intro}
          </p>
        </div>
        <fieldset className="explorer-tabs">
          <legend className="visually-hidden">Choose a discipline</legend>
          {disciplines.map((d, i) => (
            <label key={d.id}>
              <input type="radio" name="explorer" value={d.id} defaultChecked={i === 0} />
              <span>{d.label}</span>
            </label>
          ))}
        </fieldset>
        <ol className="explorer-list">
          {disciplines.map((d, i) => (
            <li key={d.id} id={`discipline-${d.id}`} data-discipline={d.id}>
              <span className="p360-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{d.label}</h3>
              <p className="explorer-core">{d[audience]}</p>
              {content.elaborations[d.id] ? <p>{content.elaborations[d.id]}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function PropertyTypes({ content }: { content: AdvisoryBuy["propertyTypes"] }) {
  return (
    <section className="section types" aria-labelledby="types-title">
      <div className="wrap types-grid">
        <div className="types-media" data-reveal="mask">
          <Slot tone="navy" brief={content.media.brief} />
        </div>
        <div>
          <h2 id="types-title" data-reveal>
            {content.heading}
          </h2>
          <p className="lede" data-reveal>
            {content.intro}
          </p>
          <dl className="types-list">
            {content.items.map((t) => (
              <div key={t._key} data-reveal>
                <dt>{t.title}</dt>
                <dd>{t.summary}</dd>
              </div>
            ))}
          </dl>
          <Link href={content.cta.href} className="button" data-reveal>
            {content.cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CapitalView({ content }: { content: AdvisoryBuy["capital"] }) {
  return (
    <section className="capital on-dark" aria-labelledby="capital-title">
      <div className="wrap capital-grid">
        <div>
          <h2 id="capital-title" data-reveal>
            {content.heading}
          </h2>
          {content.body.map((p) => (
            <p key={p} data-reveal>
              {p}
            </p>
          ))}
        </div>
        <ul className="capital-tools" aria-label="Tools of the Trade calculators">
          {content.tools.map((t) => (
            <li key={t._key} data-reveal>
              <Link href={t.href}>
                <span>{t.label}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProcessTimeline({ content }: { content: AdvisoryBuy["process"] }) {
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
        <p className="process-note">{content.note}</p>
      </div>
    </section>
  );
}

export function NextMoveBand({ content }: { content: AdvisoryBuy["nextMove"] }) {
  return (
    <section className="section band" aria-labelledby="band-title">
      <div className="wrap band-inner">
        <h2 id="band-title" data-reveal>
          {content.heading}
        </h2>
        <div>
          {content.body.map((p) => (
            <p key={p} data-reveal>
              {p}
            </p>
          ))}
          <Link href={content.cta.href} className="arrow-link" data-reveal>
            {content.cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* Picks and films. Nothing is shown as a pick or a visit until an approved record exists. */
export function CloserLookBand({ content }: { content: AdvisoryBuy["closerLook"] }) {
  return (
    <section className="section closer-band" aria-labelledby="closer-band-title">
      <div className="wrap">
        <h2 id="closer-band-title" data-reveal>
          {content.heading}
        </h2>
        <div className="closer-band-grid">
          {content.items.map((item) => (
            <div key={item._key} data-reveal>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </div>
          ))}
        </div>
        {showDemo ? <p className="preview-note">{content.previewNote}</p> : null}
      </div>
    </section>
  );
}

export function FaqList({ heading, items }: { heading: string; items: Faq[] }) {
  return (
    <section className="section faqs" aria-labelledby="faqs-title">
      <div className="wrap">
        <h2 id="faqs-title" data-reveal>
          {heading}
        </h2>
        {/* Accordions built on the browser's own details element: keyboard and screen-reader
            support come with it, no script is needed, and every answer stays in the page
            source for search and answer engines. The first question starts open. */}
        <div className="faq-list">
          {items.map((f, i) => (
            <details key={f._key} id={`faq-${f._key}`} className="faq" open={i === 0}>
              <summary>
                <h3>{f.question}</h3>
                <span className="faq-mark" aria-hidden="true" />
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
