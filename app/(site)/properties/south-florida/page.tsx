import type { Metadata } from "next";
import Link from "next/link";
import { PropertyCard, SampleBanner } from "@/components/Property";
import { sampleAttribution, sampleListings, sampleParam } from "@/lib/idx/south-florida/sample";

// The South Florida property search. This file imports only the South Florida feed.
// The feed is not connected: the page shows one invented sample so the design can be reviewed.

export const metadata: Metadata = {
  title: "South Florida Properties",
  description: "Homes across Miami, South Miami, Pinecrest and Fort Lauderdale. This search runs on its own listing source, separate from the Florida Keys.",
  alternates: { canonical: "/properties/south-florida/" },
  robots: { index: false, follow: false },
};

export default function FeedPage() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Properties</p>
        <h1>South Florida Properties</h1>
        <p className="lede">Homes across Miami, South Miami, Pinecrest and Fort Lauderdale. This search runs on its own listing source, separate from the Florida Keys.</p>
        <p className="notice">
          The live listing feed is not connected yet. Search, filters, map and saved properties arrive with it. Below
          is one sample listing so the property page can be reviewed.
        </p>
        <div className="pcard-grid">
          {sampleListings.map((l) => (
            <PropertyCard key={l.listingId} listing={l} href={`/properties/south-florida/${sampleParam(l)}/`} />
          ))}
        </div>
        <SampleBanner />
        <p className="property-disclaimer">{sampleAttribution.disclaimer}</p>
        <div className="actions">
          <Link href="/places/south-florida/" className="button ghost">
            South Florida places
          </Link>
          <Link href="/contact/" className="button">
            Let’s Talk
          </Link>
        </div>
      </div>
    </section>
  );
}
