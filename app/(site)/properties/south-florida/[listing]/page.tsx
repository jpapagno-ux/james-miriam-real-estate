import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetail } from "@/components/Property";
import { findSample, sampleAttribution, sampleListings, sampleParam } from "@/lib/idx/south-florida/sample";

// South Florida property detail. This file imports only the South Florida feed.

type Params = { listing: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return sampleListings.map((l) => ({ listing: sampleParam(l) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { listing } = await params;
  const l = findSample(listing);
  if (!l) return {};
  return {
    title: `${l.headline}, ${l.locality}${l.isSample ? " (sample listing)" : ""}`,
    description: l.description,
    alternates: { canonical: `/properties/south-florida/${listing}/` },
    // Samples are never indexed. Real listings follow the MLS's indexing rule.
    robots: { index: false, follow: false },
  };
}

export default async function ListingPage({ params }: { params: Promise<Params> }) {
  const { listing } = await params;
  const l = findSample(listing);
  if (!l) notFound();
  return <PropertyDetail listing={l} attribution={sampleAttribution} />;
}
