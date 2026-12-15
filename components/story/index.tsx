import Link from "next/link";
import type { BrandStory, GatedCta, TextBlock } from "@/content/types";
import { agentList } from "@/content/agents";
import { isBuilt } from "@/lib/routes";
import { Slot } from "../Slot";

// Our Story sections (CS-04). No copy lives here. Links to pages that are not built are hidden.

export function CtaRow({ ctas, primary = false }: { ctas: GatedCta[]; primary?: boolean }) {
  const shown = ctas.filter((c) => isBuilt(c.href));
  if (!shown.length) return null;
  return (
    <ul className="story-ctas" data-reveal>
      {shown.map((c, i) => (
        <li key={c._key}>
          <Link href={c.href!} className={primary && i === 0 ? "button" : "arrow-link"}>
            {c.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function StoryBand({ content, tone = "paper", ctas, children }: { content: TextBlock; tone?: "paper" | "ivory"; ctas?: GatedCta[]; children?: React.ReactNode }) {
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
          {ctas ? <CtaRow ctas={ctas} /> : null}
        </div>
      </div>
    </section>
  );
}

export function TwoPerspectives({ content }: { content: BrandStory["perspectives"] }) {
  return (
    <section className="section" aria-labelledby="two-perspectives-title">
      <div className="wrap">
        <h2 id="two-perspectives-title" data-reveal>
          {content.heading}
        </h2>
        {content.body.map((p) => (
          <p key={p} className="lede story-lede" data-reveal>
            {p}
          </p>
        ))}
        <ul className="story-cards">
          {agentList.map((a) => {
            const cta = content.ctas.find((c) => c._key === a.key)!;
            return (
              <li key={a.key} data-reveal>
                <Slot tone={a.key === "james" ? "navy" : "espresso"} brief={`Approved portrait of ${a.name}`} className="story-portrait" essential />
                <h3>{a.name}</h3>
                <p>{a.role}</p>
                <Link href={cta.href!} className="arrow-link">
                  {cta.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function FloridaJourney({ content }: { content: BrandStory["journey"] }) {
  return (
    <section className="section band sell-band sell-ivory" id="our-florida-journey" aria-labelledby="journey-title">
      <div className="wrap">
        <h2 id="journey-title" data-reveal>
          {content.heading}
        </h2>
        <p className="lede story-lede" data-reveal>
          {content.body[0]}
        </p>
        <ol className="journey">
          {content.entries.map((e) => (
            <li key={e._key} data-reveal>
              <span className="journey-dot" aria-hidden="true" />
              <h3>{isBuilt(e.href) ? <Link href={e.href}>{e.place}</Link> : e.place}</h3>
              <p>{e.relationship}</p>
            </li>
          ))}
        </ol>
        <div className="story-text">
          {content.body.slice(1).map((p) => (
            <p key={p} data-reveal>
              {p}
            </p>
          ))}
          <CtaRow ctas={content.ctas} />
        </div>
      </div>
    </section>
  );
}
