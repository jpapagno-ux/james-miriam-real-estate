import Link from "next/link";
import type { AgentRecord } from "@/content/agents";
import { agentList } from "@/content/agents";
import { breadcrumb, brokerageNode, ids, personNode, teamNode } from "@/lib/schema";
import { domains, site } from "@/lib/site";
import { BrokerageLogo } from "../BrokerageLogo";
import { OfficeCards } from "../OfficeCards";
import { Slot } from "../Slot";
import { CtaRow, StoryBand } from "../story";

// One advisor profile (DA-01, narrative from CS-04), drawn from content/agents.ts and the shared
// site records. One page per person; listings, places, tools and articles are linked, not copied.

export function agentStructuredData(agent: AgentRecord) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${domains.origin}${agent.path}#profile`,
        url: `${domains.origin}${agent.path}`,
        name: agent.seo.title,
        inLanguage: "en-US",
        isPartOf: { "@id": ids.website },
        mainEntity: { "@id": ids[agent.key] },
      },
      personNode(agent.key),
      teamNode,
      brokerageNode,
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Our Story", path: "/our-story/" },
        { name: agent.name, path: agent.path },
      ]),
    ],
  };
}

export function AgentProfile({ agent }: { agent: AgentRecord }) {
  const person = site.people.find((p) => p.key === agent.key)!;
  const other = agentList.find((a) => a.key !== agent.key)!;
  const first = agent.name.split(" ")[0];
  const [lead, ...rest] = agent.sections;
  return (
    <>
      <section className="section agent-hero">
        <div className="wrap agent-hero-grid">
          <div>
            <nav aria-label="Breadcrumb" className="crumbs">
              <Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/our-story/">Our Story</Link> <span aria-hidden="true">/</span>{" "}
              <span aria-current="page">{agent.name}</span>
            </nav>
            <p className="eyebrow">{site.team}</p>
            <h1>{agent.name}</h1>
            <p className="lede">{agent.role}</p>
            {lead ? (
              <>
                <h2 className="agent-lead-heading">{lead.heading}</h2>
                {lead.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </>
            ) : null}
            {person.language ? <p lang="es">{person.language}</p> : null}
            <ul className="agent-contact">
              <li>
                <a href={person.phoneHref}>{person.phone}</a>
              </li>
              <li>
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </li>
              {agent.nmls ? <li className="agent-nmls">NMLS ID {agent.nmls}</li> : null}
            </ul>
            <div className="agent-brokerage">
              <BrokerageLogo />
            </div>
          </div>
          <Slot tone={agent.key === "james" ? "navy" : "espresso"} brief={`Approved portrait of ${agent.name}`} className="agent-portrait" essential />
        </div>
      </section>

      {rest.map((s, i) => (
        <StoryBand key={s._key} content={s} tone={i % 2 === 0 ? "ivory" : "paper"} />
      ))}

      <section className="section agent-close on-dark" aria-labelledby={agent.closing.heading ? "close-title" : undefined} aria-label={agent.closing.heading ? undefined : `Contact ${first}`}>
        <div className="wrap">
          {agent.closing.heading ? <h2 id="close-title">{agent.closing.heading}</h2> : null}
          <CtaRow ctas={agent.closing.ctas} primary />
          <p className="agent-other">
            <Link href={other.path}>Meet {other.name.split(" ")[0]}</Link>
            <span aria-hidden="true"> · </span>
            <Link href="/our-story/">Our Story</Link>
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="offices-title">
        <div className="wrap">
          <h2 id="offices-title">{site.brokerage} offices</h2>
          <OfficeCards />
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(agentStructuredData(agent)) }} />
    </>
  );
}
