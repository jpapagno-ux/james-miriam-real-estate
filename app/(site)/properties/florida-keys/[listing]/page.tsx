import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetail } from "@/components/Property";
import { findByParam, listingParam } from "@/lib/idx/shared/types";
import { exampleAttribution, exampleListings } from "@/lib/idx/florida-keys/examples";
import { sampleAttribution, sampleListings } from "@/lib/idx/florida-keys/sample";
import { showDemo } from "@/lib/release";

// Florida Keys properties. This file imports only the Florida Keys source.

type Params = { listing: string };

// Example and sample listings are for private review only (launch clearance).
const all = showDemo ? [...exampleListings, ...sampleListings] : [];

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return all.map((l) => ({ listing: listingParam(l) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { listing } = await params;
  const l = findByParam(all, listing);
  if (!l) return {};
  const kind = l.isSample ? " (sample listing)" : l.isExample ? " (example for private review)" : "";
  return {
    title: `${l.headline}, ${l.locality}${kind}`,
    description: l.description,
    alternates: { canonical: `/properties/florida-keys/${listing}/` },
    // Samples and examples are never indexed. Real listings follow the MLS's indexing rule.
    robots: { index: false, follow: false },
  };
}

export default async function ListingPage({ params }: { params: Promise<Params> }) {
  const { listing } = await params;
  const l = findByParam(all, listing);
  if (!l) notFound();
  return <PropertyDetail listing={l} attribution={l.isExample ? exampleAttribution : sampleAttribution} />;
}
