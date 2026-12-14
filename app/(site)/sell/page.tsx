import type { Metadata } from "next";
import "../../home.css";
import "../../home-cs01.css";
import "../../advisory.css";
import { CapitalView, FaqList } from "@/components/advisory";
import { EditorialBand, PreparationOptions, PublishedGuides, SecondaryCta, SellingProcess } from "@/components/advisory/sell";
import { EditorialHero, PersonalConsultation } from "@/components/home";
import { sell } from "@/content/sell";
import homeSeo from "@/content/seo/home.json";
import seo from "@/content/seo/sell.json";
import { breadcrumb, brokerageNode, ids, teamNode } from "@/lib/schema";

// WHY SELL WITH US (CS-03). Eleven sections in the order the brief sets, composed from
// content/sell.ts. Layout only: the copy and metadata are content.

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: seo.canonicalPath },
  openGraph: { type: "website", title: seo.title, description: seo.description, url: seo.canonicalPath },
};

// WebPage, Service and BreadcrumbList, matching what the page shows and reusing the accepted
// team and brokerage identifiers. No rating, review, credential or FAQ markup is asserted.
const url = `${seo.productionOrigin}${seo.canonicalPath}`;
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": `${url}#webpage`, url, name: seo.title, description: seo.description, inLanguage: "en-US", isPartOf: { "@id": ids.website }, about: { "@id": `${url}#service` } },
    {
      "@type": "Service",
      "@id": `${url}#service`,
      serviceType: "Residential real estate seller representation",
      provider: { "@id": ids.team },
      areaServed: homeSeo.serviceAreas.map((name) => ({ "@type": "Place", name: `${name}, Florida` })),
      url,
    },
    teamNode,
    brokerageNode,
    breadcrumb([
      { name: "Home", path: "/" },
      { name: "Sell", path: seo.canonicalPath },
    ]),
  ],
};

export default function SellPage() {
  return (
    <>
      {/* 01 — Editorial hero */}
      <EditorialHero content={sell.hero} kicker={sell.eyebrow} breadcrumb={[{ label: "Home", href: "/" }, { label: "Sell" }]} />
      {/* 02 — Seller decision framework */}
      <EditorialBand content={sell.framework} />
      {/* 03 — Preparation options */}
      <PreparationOptions content={sell.preparation} />
      {/* 04 — Pricing and evidence */}
      <EditorialBand content={sell.pricing} />
      {/* 05 — Marketing and distribution */}
      <EditorialBand content={sell.marketing} tone="ivory" />
      {/* 06 — Seller net proceeds tool (the existing calculator) */}
      <CapitalView content={sell.netProceeds} />
      {/* 07 — Geographic expertise */}
      <EditorialBand content={sell.geography}>
        <PublishedGuides />
      </EditorialBand>
      {/* 08 — Specialist situations */}
      <EditorialBand content={sell.specialist} tone="ivory" />
      {/* 09 — Process timeline */}
      <SellingProcess content={sell.process} />
      {/* 10 — FAQs */}
      <FaqList heading={sell.faqs.heading} items={sell.faqs.items} />
      {/* 11 — Seller consultation */}
      <PersonalConsultation content={sell.consultation} />
      <SecondaryCta cta={sell.consultation.secondary} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
