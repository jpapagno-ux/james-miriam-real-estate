import type { Metadata } from "next";
import "../../home.css";
import "../../home-cs01.css";
import "../../advisory.css";
import { CapitalView, CloserLookBand, DisciplineExplorer, FaqList, NextMoveBand, ProcessTimeline, PropertyTypes } from "@/components/advisory";
import { EditorialHero, GeographicGateway, PersonalConsultation } from "@/components/home";
import { buy } from "@/content/buy";
import perspective360 from "@/content/perspective360.json";
import seo from "@/content/seo/buy.json";
import { site } from "@/lib/site";

// WHY BUY WITH US (CS-02). Ten sections composed from content/buy.ts. Layout order only:
// the copy, the metadata and the six shared disciplines are content.

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: seo.canonicalPath },
  openGraph: { type: "website", title: seo.title, description: seo.description },
};

// WebPage and BreadcrumbList, both matching what the page shows. People and the brokerage
// are referenced by name only. No office, rating, review or FAQ markup is asserted.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      url: `${seo.productionOrigin}${seo.canonicalPath}`,
      name: seo.title,
      description: seo.description,
      inLanguage: "en-US",
      about: [
        { "@type": "Person", name: "James Papagno", worksFor: { "@type": "Organization", name: site.brokerage } },
        { "@type": "Person", name: "Miriam Papagno", worksFor: { "@type": "Organization", name: site.brokerage } },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${seo.productionOrigin}/` },
        { "@type": "ListItem", position: 2, name: "Buy", item: `${seo.productionOrigin}${seo.canonicalPath}` },
      ],
    },
  ],
};

export default function BuyPage() {
  return (
    <>
      {/* 01 — Hero and consultation pathway */}
      <EditorialHero content={buy.hero} breadcrumb={[{ label: "Home", href: "/" }, { label: "Buy" }]} />
      {/* 02 — The 360° Perspective */}
      <DisciplineExplorer content={buy.perspective} disciplines={perspective360.disciplines} audience="buyer" />
      {/* 03 — Property-type discovery */}
      <PropertyTypes content={buy.propertyTypes} />
      {/* 04 — Through the Eyes of Capital */}
      <CapitalView content={buy.capital} />
      {/* 05 — Buying process */}
      <ProcessTimeline content={buy.process} />
      {/* 06 — Geographic discovery */}
      <GeographicGateway content={buy.geography} />
      {/* 07 — Your Next Move */}
      <NextMoveBand content={buy.nextMove} />
      {/* 08 — Picks and Walk With Us */}
      <CloserLookBand content={buy.closerLook} />
      {/* 09 — Buyer FAQs */}
      <FaqList heading={buy.faqs.heading} items={buy.faqs.items} />
      {/* 10 — Personal consultation */}
      <PersonalConsultation content={buy.consultation} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
