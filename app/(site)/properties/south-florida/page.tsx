import type { Metadata } from "next";
import { AreaProperties } from "@/components/AreaProperties";
import { exampleAttribution, exampleListings } from "@/lib/idx/south-florida/examples";
import { sampleAttribution, sampleListings } from "@/lib/idx/south-florida/sample";
import { showDemo } from "@/lib/release";

// South Florida properties. This file imports only the South Florida source.
// The feed is not connected: the page shows examples for private review and one invented sample.

export const metadata: Metadata = {
  title: "South Florida Properties",
  description: "Homes across Miami, South Miami, Pinecrest and Fort Lauderdale. This search runs on its own listing source, separate from the Florida Keys.",
  alternates: { canonical: "/properties/south-florida/" },
  robots: { index: false, follow: false },
};

export default function AreaPage() {
  return (
    <AreaProperties
      area="south-florida"
      intro="Homes across Miami, South Miami, Pinecrest and Fort Lauderdale. This search runs on its own listing source, separate from the Florida Keys."
      notice="The live listing feed is not connected yet. Filters, saved properties and search-as-you-move arrive with it. The map and the properties below are examples for private review."
      listings={showDemo ? [...exampleListings, ...sampleListings] : []}
      disclaimers={showDemo ? [exampleAttribution.disclaimer, sampleAttribution.disclaimer] : []}
      placesHref="/places/south-florida/"
    />
  );
}
