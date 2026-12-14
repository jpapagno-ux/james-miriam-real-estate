import type { Metadata } from "next";
import Link from "next/link";
import "../../agent.css";
import { OfficeCards } from "@/components/OfficeCards";
import { breadcrumb, ids } from "@/lib/schema";
import { domains, site } from "@/lib/site";

// Contact page (DA-01 §4): both advisors and both brokerage offices, as real text.
// The enquiry form and its routing are not built yet, so nothing is collected here.
const title = "Let’s Talk";
const description = `Contact ${site.team} at ${site.brokerage}: direct telephone and email for each, and the South Miami and Miami Beach offices.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact/" },
  openGraph: { type: "website", title, description, url: "/contact/" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "ContactPage", url: `${domains.origin}/contact/`, name: title, inLanguage: "en-US", isPartOf: { "@id": ids.website }, about: { "@id": ids.team } },
    breadcrumb([
      { name: "Home", path: "/" },
      { name: title, path: "/contact/" },
    ]),
  ],
};

export default function ContactPage() {
  return (
    <>
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">
            {site.team} · {site.brokerage}
          </p>
          <h1>{title}</h1>
          <p className="lede">Call or email James or Miriam directly.</p>
          <ul className="contact-people">
            {site.people.map((p) => (
              <li key={p.key} className="office-card">
                <h2 className="office-name">
                  <Link href={domains.agentPaths[p.key]}>{p.name}</Link>
                </h2>
                <p>Real Estate Associate, {site.brokerage}</p>
                <ul className="office-links">
                  <li>
                    <a href={p.phoneHref}>{p.phone}</a>
                  </li>
                  <li>
                    <a href={`mailto:${p.email}`}>{p.email}</a>
                  </li>
                </ul>
                {p.language ? <p lang="es">{p.language}</p> : null}
                {p.nmls ? <p>NMLS ID {p.nmls}</p> : null}
              </li>
            ))}
          </ul>
          <p className="notice">Preview note: the enquiry form is being built. Until then, please call or email.</p>
        </div>
      </section>
      <section className="section agent-band" aria-labelledby="offices-title">
        <div className="wrap">
          <h2 id="offices-title">{site.brokerage} offices</h2>
          <OfficeCards />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
