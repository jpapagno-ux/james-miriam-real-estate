import Link from "next/link";
import type { AgentRecord } from "@/content/agents";
import { agentList } from "@/content/agents";
import { regions } from "@/lib/places";
import { breadcrumb, brokerageNode, ids, personNode, teamNode } from "@/lib/schema";
import { domains, site } from "@/lib/site";
import { BrokerageLogo } from "../BrokerageLogo";
import { OfficeCards } from "../OfficeCards";
import { Slot } from "../Slot";

// One advisor page (DA-01 §5), drawn from content/agents.ts and the shared site records.
// Listings, places, tools and articles are linked, never copied under the advisor address.
const shared = [
  { label: "Buy", href: "/buy/" },
  { label: "Sell", href: "/sell/" },
  { label: "Properties", href: "/properties/" },
  { label: "Tools of the Trade™", href: "/tools/" },
  { label: "Perspectives", href: "/perspectives/" },
];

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
        { name: agent.name, path: agent.path },
      ]),
    ],
  };
}

export function AgentProfile({ agent }: { agent: AgentRecord }) {
  const person = site.people.find((p) => p.key === agent.key)!;
  const other = agentList.find((a) => a.key !== agent.key)!;
  const first = agent.name.split(" ")[0];
  return (
    <>
      <section className="section agent-hero">
        <div className="wrap agent-hero-grid">
          <div>
            <nav aria-label="Breadcrumb" className="crumbs">
              <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span aria-current="page">{agent.name}</span>
            </nav>
            <p className="eyebrow">{site.team}</p>
            <h1>{agent.name}</h1>
            <p className="lede">{agent.role}</p>
            {agent.facts.map((f) => (
              <p key={f}>{f}</p>
            ))}
            {person.language ? <p lang="es">{person.language}</p> : null}
            <ul className="agent-contact">
              <li>
                <a href={person.phoneHref}>{person.phone}</a>
              </li>
              <li>
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </li>
            </ul>
            <div className="actions">
              <a href={person.phoneHref} className="button">
                Call {first}
              </a>
              <Link href="/contact/" className="button ghost">
                Let’s Talk
              </Link>
            </div>
            <div className="agent-brokerage">
              <BrokerageLogo />
            </div>
          </div>
          <Slot tone={agent.key === "james" ? "navy" : "espresso"} brief={`Portrait of ${agent.name}`} className="agent-portrait" />
        </div>
      </section>

      <section className="section agent-band" aria-labelledby="about-title">
        <div className="wrap">
          <h2 id="about-title">About {first}</h2>
          {agent.biography ? (
            <p className="lede">{agent.biography}</p>
          ) : (
            <p className="notice">Preview note: {first}’s biography has not been supplied yet. Nothing is published here until {first} approves it.</p>
          )}
          <h3>Areas of focus</h3>
          <ul className="agent-focus">
            {agent.focus.items.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {agent.focus.status === "proposed" ? (
            <p className="notice">Preview note: these are proposed categories. {first} confirms them before release.</p>
          ) : null}
        </div>
      </section>

      <section className="section" aria-labelledby="where-title">
        <div className="wrap">
          <h2 id="where-title">Where {first} works</h2>
          <ul className="agent-links">
            {regions.map((r) => (
              <li key={r.slug}>
                <Link href={`/places/${r.slug}/`}>{r.name}</Link>
                <span>{r.character}</span>
              </li>
            ))}
          </ul>
          <h3>With {site.team}</h3>
          <ul className="agent-shared">
            {shared.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
            <li>
              <Link href={other.path}>{other.name}</Link>
            </li>
          </ul>
        </div>
      </section>

      {agent.lending ? (
        <section className="section agent-band" aria-labelledby="lending-title">
          <div className="wrap">
            <h2 id="lending-title">Mortgage licence</h2>
            <p>NMLS ID {agent.lending.nmls}</p>
            <p>{agent.lending.note}</p>
            {agent.lending.noteStatus === "proposed" ? (
              <p className="notice">Preview note: this wording is proposed and awaits compliance approval.</p>
            ) : null}
          </div>
        </section>
      ) : null}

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
