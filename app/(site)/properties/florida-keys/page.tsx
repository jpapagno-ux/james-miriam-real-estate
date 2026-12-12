import type { Metadata } from "next";
import Link from "next/link";
import { PropertyCard, SampleBanner } from "@/components/Property";
import { sampleAttribution, sampleListings, sampleParam } from "@/lib/idx/florida-keys/sample";

// The Florida Keys property search. This file imports only the Florida Keys feed.
// The feed is not connected: the page shows one invented sample so the design can be reviewed.

export const metadata: Metadata = {
  title: "Florida Keys Properties",
  description: "Homes from Key Largo to Key West. This search runs on its own listing source, separate from South Florida.",
  alternates: { canonical: "/properties/florida-keys/" },
  robots: { index: false, follow: false },
};

export default function FeedPage() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Properties</p>
        <h1>Florida Keys Properties</h1>
        <p className="lede">Homes from Key Largo to Key West. This search runs on its own listing source, separate from South Florida.</p>
        <p className="notice">
          The live listing feed is not connected yet. Search, filters, map and saved properties arrive with it. Below
          is one sample listing so the property page can be reviewed.
        </p>
        <div className="pcard-grid">
          {sampleListings.map((l) => (
            <PropertyCard key={l.listingId} listing={l} href={`/properties/florida-keys/${sampleParam(l)}/`} />
          ))}
        </div>
        <SampleBanner />
        <p className="property-disclaimer">{sampleAttribution.disclaimer}</p>
        <div className="actions">
          <Link href="/places/florida-keys/" className="button ghost">
            Florida Keys places
          </Link>
          <Link href="/contact/" className="button">
            Let’s Talk
          </Link>
        </div>
      </div>
    </section>
  );
}
