import Link from "next/link";
import { showDemo } from "@/lib/release";
import { isBuilt } from "@/lib/routes";
import type { Discipline, Homepage } from "@/content/types";
import { AreaTag, areaStyle } from "@/components/AreaTag";
import { CouplePhoto } from "@/components/CouplePhoto";
import { Slot } from "@/components/Slot";

// The homepage's ten reusable sections (CS-01). Each receives its content as a prop from
// content/home.ts, the record that becomes the Sanity "homepage" document. None holds copy.

const step = (i: number) => ({ ["--i" as string]: i }) as React.CSSProperties;

function Paragraphs({ body, className }: { body: string[]; className?: string }) {
  return (
    <>
      {body.map((p) => (
        <p key={p} className={className} data-reveal>
          {p}
        </p>
      ))}
    </>
  );
}

// A short question with a direct, visible answer (AEO). Server-rendered inside its chapter.
function DirectAnswer({ item, level = 3 }: { item: { question: string; answer: string }; level?: 3 | 4 }) {
  const H = level === 3 ? "h3" : "h4";
  return (
    <div className="answer" data-reveal>
      <H className="answer-q">{item.question}</H>
      <p className="answer-a">{item.answer}</p>
    </div>
  );
}

function PreviewNote({ children }: { children: React.ReactNode }) {
  // Private-review wording never appears in the public build (launch clearance).
  if (!showDemo) return null;
  return <p className="preview-note">{children}</p>;
}

/* 01 */
type HeroContent = { heading: string; subheading?: string; body: string[]; ctas: Homepage["hero"]["ctas"]; media: Homepage["hero"]["media"] };

export function EditorialHero({
  content,
  kicker,
  places,
  breadcrumb,
}: {
  content: HeroContent;
  kicker?: string;
  places?: { label: string; href: string }[];
  breadcrumb?: { label: string; href?: string }[];
}) {
  return (
    <section className="hero on-dark" aria-labelledby="hero-title">
      <Slot tone="navy" brief={content.media.brief} className="hero-media" parallax />
      <div className="hero-shade" aria-hidden="true" />
      <div className="wrap hero-inner">
        {breadcrumb ? (
          <nav aria-label="Breadcrumb" className="crumbs rise" style={step(0)}>
            <ol>
              {breadcrumb.map((b) => (
                <li key={b.label}>{b.href ? <Link href={b.href}>{b.label}</Link> : <span aria-current="page">{b.label}</span>}</li>
              ))}
            </ol>
          </nav>
        ) : null}
        {kicker ? (
          <p className="eyebrow rise" style={step(0)}>
            {kicker}
          </p>
        ) : null}
        <h1 id="hero-title" className="rise" style={step(1)}>
          {content.heading}
        </h1>
        {content.subheading ? (
          <p className="hero-sub rise" style={step(2)}>
            {content.subheading}
          </p>
        ) : null}
        {content.body.map((p) => (
          <p key={p} className="hero-lede rise" style={step(3)}>
            {p}
          </p>
        ))}
        <div className="actions rise" style={step(4)}>
          {content.ctas.map((c, i) => (
            <Link key={c._key} href={c.href} className={i === 0 ? "button" : "button ghost"}>
              {c.label}
            </Link>
          ))}
        </div>
      </div>
      {places ? (
        <nav className="hero-places" aria-label="Places we work">
          <ul className="wrap">
            {places.map((p) => (
              <li key={p.href}>
                <Link href={p.href}>{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </section>
  );
}

/* 02 — The six disciplines with a buyer / seller selector.
   The selector is two radio buttons and CSS, so it needs no JavaScript and no animation.
   Both explanations are always in the page; a browser without :has() simply shows both. */
export function Perspective360({
  content,
  disciplines,
}: {
  content: Pick<Homepage["perspective"], "eyebrow" | "heading" | "body" | "selectorLegend">;
  disciplines: Discipline[];
}) {
  return (
    <section className="why p360" aria-labelledby="p360-title">
      <div className="wrap why-grid">
        <figure className="why-figure" data-reveal="mask">
          <CouplePhoto variant="portrait" sizes="(max-width: 1023px) 100vw, 42vw" className="why-photo" />
        </figure>
        <div className="why-story">
          {content.eyebrow !== content.heading ? (
            <p className="eyebrow ruled" data-reveal>
              {content.eyebrow}
            </p>
          ) : null}
          <h2 id="p360-title" data-reveal>
            {content.heading}
          </h2>
          <Paragraphs body={content.body} />
        </div>
      </div>
      <div className="wrap">
        <fieldset className="p360-switch">
          <legend>{content.selectorLegend}</legend>
          <label>
            <input type="radio" name="p360-view" value="buyer" defaultChecked />
            <span>For buyers</span>
          </label>
          <label>
            <input type="radio" name="p360-view" value="seller" />
            <span>For sellers</span>
          </label>
        </fieldset>
        <ul className="p360-list">
          {disciplines.map((d, i) => (
            <li key={d.id} id={`discipline-${d.id}`}>
              <span className="p360-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{d.label}</h3>
              <p className="for-buyer">
                <span className="p360-who">For buyers: </span>
                {d.buyer}
              </p>
              <p className="for-seller">
                <span className="p360-who">For sellers: </span>
                {d.seller}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 02, continued — Why Buy and Why Sell */
export function BuySellPathways({ content }: { content: Homepage["perspective"] }) {
  const cards = [
    { ...content.whyBuy, tone: "navy" as const, ghost: false },
    { ...content.whySell, tone: "espresso" as const, ghost: true },
  ];
  return (
    <section className="paths on-dark" aria-label="Buying and selling with us">
      {cards.map((c) => (
        <article className="path" key={c.title}>
          <Slot tone={c.tone} brief={c.media.brief} className="path-media" />
          <div className="path-shade" aria-hidden="true" />
          <div className="path-body">
            <p className="eyebrow ruled">{c.title}</p>
            <h3 className="path-title">{c.heading}</h3>
            {c.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <DirectAnswer item={c.answer} level={4} />
            <Link href={c.cta.href} className={c.ghost ? "button ghost" : "button"}>
              {c.cta.label}
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

/* 03 */
export function NextMovePreview({ content }: { content: Homepage["nextMove"] }) {
  return (
    <section className="nextmove" aria-labelledby="nextmove-title">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow ruled" data-reveal>
            {content.eyebrow}
          </p>
          <h2 id="nextmove-title" data-reveal>
            {content.heading}
          </h2>
          <Paragraphs body={content.body} />
        </div>
        <ul className="nextmove-grid">
          {content.pathways.map((p, i) => (
            <li key={p._key} data-reveal style={step(i % 3)}>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
            </li>
          ))}
        </ul>
        <p className="nextmove-close" data-reveal>
          {content.closing}
        </p>
        <DirectAnswer item={content.answer} />
        <Link href={content.cta.href} className="button" data-reveal>
          {content.cta.label}
        </Link>
      </div>
    </section>
  );
}

/* 04 — Jim & Miriam's Picks. Shows placeholders until real, approved selections exist. */
export function PropertyPicks({ content }: { content: Homepage["closerLook"]["picks"] }) {
  return (
    <div className="picks">
      <div className="picks-text">
        <h3 data-reveal>{content.title}</h3>
        <p className="picks-tagline" data-reveal>
          {content.tagline}
        </p>
        <Paragraphs body={content.body} />
      </div>
      <ul className="picks-grid">
        {content.kinds.map((k, i) => (
          <li key={k._key} data-reveal style={step(i)}>
            <Slot tone={i === 1 ? "sand" : i === 2 ? "espresso" : "navy"} brief={`${k.label}: awaiting a selection`} quiet />
            <h4>{k.label}</h4>
            <p>{k.focus}</p>
          </li>
        ))}
      </ul>
      <PreviewNote>{content.previewNote}</PreviewNote>
    </div>
  );
}

/* 04, continued — Walk With Us */
export function WalkWithUsPreview({ content }: { content: Homepage["closerLook"]["walk"] }) {
  return (
    <div className="walk">
      <div className="walk-media" data-reveal="mask">
        <Slot tone="espresso" brief={`${content.media.brief}: none recorded yet`} />
      </div>
      <div className="walk-text">
        <h3 data-reveal>{content.title}</h3>
        <p className="picks-tagline" data-reveal>
          {content.tagline}
        </p>
        <Paragraphs body={content.body} />
        <PreviewNote>{content.previewNote}</PreviewNote>
      </div>
    </div>
  );
}

/* 05 */
type GatewayContent = Omit<Homepage["findYourPlace"], "answer"> & { answer?: Homepage["findYourPlace"]["answer"]; more?: { label: string; href: string } };

export function GeographicGateway({ content }: { content: GatewayContent }) {
  return (
    <section className="gateways geo" aria-labelledby="geo-title">
      <div className="wrap">
        <div className="section-head">
          {content.eyebrow !== content.heading ? (
            <p className="eyebrow ruled" data-reveal>
              {content.eyebrow}
            </p>
          ) : null}
          <h2 id="geo-title" data-reveal>
            {content.heading}
          </h2>
          <Paragraphs body={content.body} />
        </div>
        <div className="geo-grid">
          {content.regions.map((r, i) => (
            <article key={r._key} className="geo-card" style={areaStyle(r.area)} data-reveal>
              <Slot tone={r.area === "south-florida" ? "navy" : r.area === "florida-keys" ? "sand" : "espresso"} brief={`${r.title} photography`} quiet />
              <div className="geo-body">
                <AreaTag area={r.area} />
                <h3>{r.title}</h3>
                <p>{r.summary}</p>
                <ul>
                  {r.places.map((p) => (
                    <li key={p.href}>
                      <Link href={p.href}>{p.name}</Link>
                    </li>
                  ))}
                </ul>
                <Link href={r.cta.href} className="arrow-link">
                  {r.cta.label}
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="geo-close">
          <Paragraphs body={content.closing} />
          {content.answer ? <DirectAnswer item={content.answer} /> : null}
          {content.more && isBuilt(content.more.href) ? (
            <Link href={content.more.href} className="arrow-link" data-reveal>
              {content.more.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* 06 */
export function IslandersHomeFeature({ content }: { content: Homepage["islanders"] }) {
  return (
    <section className="islanders" aria-labelledby="islanders-title">
      <Slot tone="sand" brief={content.media.brief} className="islanders-media" parallax />
      <div className="wrap">
        <div className="islanders-panel" data-reveal>
          <p className="eyebrow ruled">{content.eyebrow}</p>
          <h2 id="islanders-title">{content.heading}</h2>
          {content.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="islanders-tagline">{content.tagline}</p>
          <Link href={content.cta.href} className="button">
            {content.cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* 07 */
export function PerspectivesPreview({ content }: { content: Homepage["perspectives"] }) {
  return (
    <section className="journal" aria-labelledby="journal-title">
      <div className="wrap journal-grid">
        <div className="journal-feature" data-reveal="mask">
          <Slot tone="espresso" brief={content.media.brief} />
        </div>
        <div>
          <p className="eyebrow ruled" data-reveal>
            {content.eyebrow}
          </p>
          <h2 id="journal-title" data-reveal>
            {content.heading}
          </h2>
          <Paragraphs body={content.body} />
          <ul className="columns-list">
            {content.columns.map((c, i) => (
              <li key={c._key} data-reveal style={step(i % 3)}>
                <h3>{c.href ? <Link href={c.href}>{c.title}</Link> : c.title}</h3>
                <p>{c.summary}</p>
              </li>
            ))}
          </ul>
          <Link href={content.cta.href} className="arrow-link" data-reveal>
            {content.cta.label}
          </Link>
          <div className="newsletter" data-reveal>
            <p>{content.newsletter}</p>
            <PreviewNote>{content.previewNote}</PreviewNote>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 08 */
type ConsultationContent = Omit<Homepage["consultation"], "subheading"> & { subheading?: string };

export function PersonalConsultation({ content }: { content: ConsultationContent }) {
  return (
    <section className="closing on-dark" aria-labelledby="closing-title">
      <div className="wrap closing-grid">
        <div className="closing-text">
          <h2 id="closing-title" data-reveal>
            {content.heading}
          </h2>
          <Paragraphs body={content.body} />
          {content.subheading ? (
            <h3 className="closing-sub" data-reveal>
              {content.subheading}
            </h3>
          ) : null}
          <p className="closing-names" data-reveal>
            {content.names}
            <br />
            {content.brokerage}
            <br />
            <span lang="es">{content.language}</span>
          </p>
          <Link href={content.cta.href} className="button" data-reveal>
            {content.cta.label}
          </Link>
        </div>
        <div className="closing-photo" data-reveal="mask">
          <CouplePhoto variant="wide" sizes="(max-width: 1023px) 100vw, 46vw" />
        </div>
      </div>
    </section>
  );
}
