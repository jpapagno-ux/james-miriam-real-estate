import type { Metadata } from "next";
import Link from "next/link";
import "../home.css";
import { Slot } from "@/components/Slot";
import { CouplePhoto } from "@/components/CouplePhoto";
import { PlacesGallery } from "@/components/PlacesGallery";
import { signaturePlaces } from "@/lib/places";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Addendum C, section 7 (Section 02). One line each, drawn from the charter.
const disciplines = [
  { name: "Real estate", note: "36 years representing buyers, sellers and investors." },
  { name: "Lending and capital", note: "How a lender and an investor look at the same property." },
  { name: "Financing structures", note: "How a purchase is structured changes what it costs." },
  { name: "Construction and development", note: "What can be built, improved or repositioned." },
  { name: "Asset management and disposition", note: "Value across the years of ownership, and at the exit." },
  { name: "Investment", note: "Return, risk and the cost of holding." },
  { name: "Project sales", note: "How new development is priced, presented and sold." },
  { name: "Relocation", note: "Moving a household, not only buying a house." },
  { name: "Lived Florida and island experience", note: "Fort Lauderdale, South Miami, Pinecrest, Summerland Key, Useppa Island and now North Captiva." },
];

const buyPoints = ["Market value", "Financing considerations", "Negotiation", "Construction potential", "Ownership expenses", "Future marketability"];
const sellPoints = ["Property positioning", "Preparation and improvement strategy", "Understanding buyer motivation", "Financing perspective", "Luxury marketing", "Negotiation and execution"];

const caseParts = ["The situation", "The challenge", "What James or Miriam recognized", "The strategy", "The disciplines involved", "The actual outcome"];

const journalTopics = ["Buying", "Selling", "Through the Eyes of Capital™", "Construction and development", "Island living", "Places", "Personal experiences"];

const heroPlaces = [
  { label: "Miami", href: "/places/south-florida/miami/" },
  { label: "Fort Lauderdale", href: "/places/south-florida/fort-lauderdale/" },
  { label: "The Keys", href: "/places/florida-keys/" },
  { label: "Captiva", href: "/places/barrier-islands/captiva/" },
  { label: "Sanibel", href: "/places/barrier-islands/sanibel/" },
  { label: "Useppa", href: "/places/barrier-islands/useppa-island/" },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: site.team,
  description: "Real estate and lifestyle advisory for South Florida, the Florida Keys and Florida’s barrier islands.",
  parentOrganization: { "@type": "Organization", name: site.brokerage },
  areaServed: ["South Florida", "Florida Keys", "Sanibel", "Captiva", "North Captiva", "Useppa Island"],
  knowsLanguage: ["en", "es"],
};

export default function HomePage() {
  return (
    <>
      {/* 01 — Cinematic hero */}
      <section className="hero on-dark" aria-labelledby="hero-title">
        <Slot tone="navy" brief="South Florida waterfront at dusk: photograph or short film" className="hero-media" parallax />
        <div className="hero-shade" aria-hidden="true" />
        <div className="wrap hero-inner">
          <p className="eyebrow rise" style={{ ["--i" as string]: 0 }}>
            {site.descriptor} · {site.brokerage}
          </p>
          <h1 id="hero-title" className="rise" style={{ ["--i" as string]: 1 }}>
            Experience Changes Your Perspective.
          </h1>
          <p className="hero-lede rise" style={{ ["--i" as string]: 2 }}>
            36 years across real estate, lending, capital, construction, development and sales — brought together to
            help buyers and sellers make better real estate decisions.
          </p>
          <div className="actions rise" style={{ ["--i" as string]: 3 }}>
            <Link href="/buy/" className="button">
              Buy with us
            </Link>
            <Link href="/sell/" className="button ghost">
              Sell with us
            </Link>
          </div>
        </div>
        <nav className="hero-places" aria-label="Markets">
          <ul className="wrap">
            {heroPlaces.map((p) => (
              <li key={p.href}>
                <Link href={p.href}>{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* 02 — Why James & Miriam */}
      <section className="why" aria-labelledby="why-title">
        <div className="wrap why-grid">
          <figure className="why-figure" data-reveal="mask">
            <CouplePhoto variant="portrait" sizes="(max-width: 1023px) 100vw, 42vw" className="why-photo" />
            <figcaption>James &amp; Miriam Papagno</figcaption>
          </figure>
          <div className="why-story">
            <p className="eyebrow ruled" data-reveal>
              Why James &amp; Miriam
            </p>
            <h2 id="why-title" data-reveal>
              Real Estate From More Than One Side of the Table.
            </h2>
            <p className="lede" data-reveal>
              Most property decisions are judged from one seat. We have sat in several: the agent’s, the lender’s, the
              builder’s, the investor’s and the owner’s.
            </p>
            <ol className="disciplines">
              {disciplines.map((d, i) => (
                <li key={d.name} data-reveal style={{ ["--i" as string]: i % 3 }}>
                  <span className="num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="name">{d.name}</span>
                  <span className="note">{d.note}</span>
                </li>
              ))}
            </ol>
            <p className="why-close" data-reveal>
              Different disciplines. Different markets. One 360-degree perspective.
            </p>
            <Link href="/our-story/" className="arrow-link" data-reveal>
              Our story
            </Link>
          </div>
        </div>
      </section>

      {/* 03 — Buy and Sell */}
      <section className="paths on-dark" aria-label="Buying and selling">
        <article className="path">
          <Slot tone="navy" brief="Interior looking out to the water at dusk" className="path-media" />
          <div className="path-shade" aria-hidden="true" />
          <div className="path-body">
            <p className="eyebrow ruled">Buying?</p>
            <h2>See Beyond the Property.</h2>
            <ul>
              {buyPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link href="/buy/" className="button">
              Why buy with us
            </Link>
          </div>
        </article>
        <article className="path">
          <Slot tone="espresso" brief="Waterfront terrace of a home prepared for sale" className="path-media" />
          <div className="path-shade" aria-hidden="true" />
          <div className="path-body">
            <p className="eyebrow ruled">Selling?</p>
            <h2>Position the Property. Understand the Buyer.</h2>
            <ul>
              {sellPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link href="/sell/" className="button ghost">
              Why sell with us
            </Link>
          </div>
        </article>
      </section>

      {/* 04 — Find Your Place */}
      <section className="gateways" aria-labelledby="gateways-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="gateways-title" data-reveal>
              Find Your Place.
            </h2>
            <p data-reveal>Two markets, two separate property searches, one team.</p>
          </div>
          <div className="gateway-grid">
            <Link href="/properties/south-florida/" className="gateway gateway-city on-dark" data-reveal="mask">
              <Slot tone="navy" brief="South Florida skyline and waterfront architecture" className="gateway-media" quiet />
              <div className="gateway-body">
                <p className="gateway-kicker">Architectural · Metropolitan · Sophisticated</p>
                <h3>South Florida</h3>
                <p>Miami · South Miami · Pinecrest · Fort Lauderdale</p>
                <span className="arrow-link">Explore South Florida</span>
              </div>
            </Link>
            <Link href="/properties/florida-keys/" className="gateway gateway-keys" data-reveal="mask" style={{ ["--i" as string]: 1 }}>
              <Slot tone="sand" brief="Florida Keys shoreline, palms and shallow water" className="gateway-media" quiet />
              <div className="gateway-body">
                <p className="gateway-kicker">Natural · Coastal · Relaxed</p>
                <h3>The Florida Keys</h3>
                <p>Key Largo · Islamorada · Marathon · Lower Keys · Key West</p>
                <span className="arrow-link">Explore the Keys</span>
              </div>
            </Link>
          </div>
          <p className="placeholder-note">Both gateway images are preview placeholders until photography is supplied.</p>
        </div>
      </section>

      {/* 05 — Signature Places */}
      <section className="places" aria-labelledby="places-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="places-title" data-reveal>
              Signature Places
            </h2>
            <p data-reveal>Cities, coastal towns and islands. Places we know, and places we have lived.</p>
            <Link href="/places/" className="arrow-link" data-reveal>
              All places
            </Link>
          </div>
        </div>
        <PlacesGallery places={signaturePlaces} />
      </section>

      {/* 06 — The Islanders Home */}
      <section className="islanders" aria-labelledby="islanders-title">
        <Slot tone="sand" brief="Barrier island from the air: beach, mangrove and open Gulf" className="islanders-media" parallax />
        <div className="wrap">
          <div className="islanders-panel" data-reveal>
            <p className="eyebrow ruled">The Islanders Home™</p>
            <h2 id="islanders-title">A Different Rhythm. A Different Perspective.</h2>
            <p className="lede">
              Island living is less about the house than about how the water shapes each day. We know it because we
              have lived it.
            </p>
            <ul className="islanders-story">
              <li>
                <strong>Summerland Key</strong>
                <span>Home in the Lower Keys.</span>
              </li>
              <li>
                <strong>Useppa Island</strong>
                <span>A second home for more than six years.</span>
              </li>
              <li>
                <strong>North Captiva Island</strong>
                <span>Where we are building our next home.</span>
              </li>
            </ul>
            <Link href="/islanders-home/" className="button">
              Explore island living
            </Link>
          </div>
        </div>
      </section>

      {/* 07 — From Experience */}
      <section className="experience" aria-labelledby="experience-title">
        <div className="wrap experience-grid">
          <div>
            <p className="eyebrow ruled" data-reveal>
              From experience
            </p>
            <h2 id="experience-title" data-reveal>
              Real Situations. Real Perspective. Real Results.
            </h2>
            <p className="lede" data-reveal>
              Our case studies are being prepared. Each one is published only with the evidence behind it and the
              client’s consent, so this space stays empty until they are ready.
            </p>
            <Link href="/case-studies/" className="arrow-link" data-reveal>
              Case studies
            </Link>
          </div>
          <div data-reveal>
            <p className="eyebrow">How each story will be told</p>
            <ol className="case-parts">
              {caseParts.map((c, i) => (
                <li key={c}>
                  <span className="num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {c}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 08 — Perspectives */}
      <section className="journal" aria-labelledby="journal-title">
        <div className="wrap journal-grid">
          <div className="journal-feature" data-reveal="mask">
            <Slot tone="espresso" brief="Lead image for the first Perspectives article" />
          </div>
          <div>
            <p className="eyebrow ruled" data-reveal>
              Perspectives
            </p>
            <h2 id="journal-title" data-reveal>
              Notes from more than one side of the table.
            </h2>
            <p data-reveal>The journal opens with the first articles in preparation, across seven subjects.</p>
            <ul className="journal-topics">
              {journalTopics.map((t, i) => (
                <li key={t} data-reveal style={{ ["--i" as string]: i % 4 }}>
                  <span>{t}</span>
                  <span className="status">In preparation</span>
                </li>
              ))}
            </ul>
            <Link href="/perspectives/" className="arrow-link" data-reveal>
              Perspectives
            </Link>
          </div>
        </div>
      </section>

      {/* 09 — Personal closing */}
      <section className="closing on-dark" aria-labelledby="closing-title">
        <div className="wrap closing-grid">
          <div className="closing-text">
            <p className="eyebrow ruled" data-reveal>
              James &amp; Miriam Papagno · {site.brokerage}
            </p>
            <h2 id="closing-title" data-reveal>
              Let’s Talk About What’s Next.
            </h2>
            <ul className="closing-paths">
              <li data-reveal>
                <Link href="/contact/">
                  <strong>Buying</strong>
                  <span>Tell us what you are looking for, and where.</span>
                </Link>
              </li>
              <li data-reveal style={{ ["--i" as string]: 1 }}>
                <Link href="/contact/">
                  <strong>Selling</strong>
                  <span>Start with a conversation about your home and your timing.</span>
                </Link>
              </li>
              <li data-reveal style={{ ["--i" as string]: 2 }}>
                <Link href="/contact/">
                  <strong>Investing</strong>
                  <span>Talk through a property, a project or a portfolio.</span>
                </Link>
              </li>
            </ul>
            <p className="closing-contact" data-reveal>
              <a href={site.contact.phoneHref}>{site.contact.phone}</a>
              <span aria-hidden="true"> · </span>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <span aria-hidden="true"> · </span>
              <span lang="es">{site.language}</span>
            </p>
          </div>
          <div className="closing-photo" data-reveal="mask">
            <CouplePhoto variant="wide" sizes="(max-width: 1023px) 100vw, 46vw" />
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
