import { showIslanders } from "@/lib/release";
import type { Metadata } from "next";
import "../home.css";
import "../home-cs01.css";
import {
  BuySellPathways,
  EditorialHero,
  GeographicGateway,
  IslandersHomeFeature,
  NextMovePreview,
  PerspectivesPreview,
  PersonalConsultation,
  Perspective360,
  PropertyPicks,
  WalkWithUsPreview,
} from "@/components/home";
import { home } from "@/content/home";
import perspective360 from "@/content/perspective360.json";
import seo from "@/content/seo/home.json";
import { ids } from "@/lib/schema";
import { site } from "@/lib/site";

// HOMEPAGE (CS-01). Eight editorial chapters, composed from content/home.ts.
// This file holds layout order only. Copy, metadata and the six disciplines are content.

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: seo.canonicalPath },
  openGraph: { type: "website", title: seo.title, description: seo.description },
  // The preview is never indexed. The sitewide switch in app/layout.tsx governs launch.
};

const heroPlaces = [
  { label: "Miami", href: "/places/south-florida/miami/" },
  { label: "Fort Lauderdale", href: "/places/south-florida/fort-lauderdale/" },
  { label: "Florida Keys", href: "/places/florida-keys/" },
  { label: "Sanibel", href: "/places/barrier-islands/sanibel/" },
  { label: "Captiva", href: "/places/barrier-islands/captiva/" },
  { label: "North Captiva", href: "/places/barrier-islands/north-captiva/" },
  { label: "Useppa", href: "/places/barrier-islands/useppa-island/" },
];

// Structured data states only what the page shows and what is verified: two people, the
// brokerage they work with, and the places named on the page. No address, rating,
// credential or office is asserted (HOMEPAGE-SEO-AEO.json, structuredDataPolicy).
const brokerage = { "@type": "Organization", "@id": ids.brokerage, name: site.brokerage };
const areaServed = seo.serviceAreas.map((name) => ({ "@type": "Place", name: `${name}, Florida` }));
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": ids.website, url: `${seo.productionOrigin}/`, name: site.team, description: seo.description, inLanguage: "en-US" },
    { "@type": "Person", "@id": ids.james, url: `${seo.productionOrigin}/james/`, name: "James Papagno", telephone: site.people[0].phone, worksFor: brokerage, areaServed, knowsLanguage: ["en", "es"] },
    { "@type": "Person", "@id": ids.miriam, url: `${seo.productionOrigin}/miriam/`, name: "Miriam Papagno", telephone: site.people[1].phone, worksFor: brokerage, areaServed, knowsLanguage: ["en", "es"] },
  ],
};

export default function HomePage() {
  return (
    <>
      {/* 01 — Experience Changes Your Perspective */}
      <EditorialHero content={home.hero} kicker={`${site.team} · ${site.brokerage}`} places={heroPlaces} />

      {/* 02 — The 360° Perspective, including Why Buy and Why Sell */}
      <Perspective360 content={home.perspective} disciplines={perspective360.disciplines} />
      <BuySellPathways content={home.perspective} />

      {/* 03 — What's Your Next Move? */}
      <NextMovePreview content={home.nextMove} />

      {/* 04 — Worth a Closer Look */}
      <section className="closer" aria-labelledby="closer-title">
        <div className="wrap">
          <h2 id="closer-title" data-reveal>
            {home.closerLook.heading}
          </h2>
          <PropertyPicks content={home.closerLook.picks} />
          <WalkWithUsPreview content={home.closerLook.walk} />
        </div>
      </section>

      {/* 05 — Find Your Place */}
      <GeographicGateway content={home.findYourPlace} />

      {/* 06 — The Islanders Home */}
      {showIslanders ? <IslandersHomeFeature content={home.islanders} /> : null}

      {/* 07 — Perspectives */}
      <PerspectivesPreview content={home.perspectives} />

      {/* 08 — Let's Talk About What's Next */}
      <PersonalConsultation content={home.consultation} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
