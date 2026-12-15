import type { Metadata } from "next";
import { AreaProperties } from "@/components/AreaProperties";
import { exampleAttribution, exampleListings } from "@/lib/idx/florida-keys/examples";
import { sampleAttribution, sampleListings } from "@/lib/idx/florida-keys/sample";
import { showDemo } from "@/lib/release";

// Florida Keys properties. This file imports only the Florida Keys source.
// The feed is not connected: the page shows examples for private review and one invented sample.

export const metadata: Metadata = {
  title: "Florida Keys Properties",
  description: "Homes from Key Largo to Key West. This search runs on its own listing source, separate from South Florida.",
  alternates: { canonical: "/properties/florida-keys/" },
  robots: { index: false, follow: false },
};

export default function AreaPage() {
  return (
    <AreaProperties
      area="florida-keys"
      intro="Homes from Key Largo to Key West. This search runs on its own listing source, separate from South Florida."
      notice="The live listing feed is not connected yet. Filters, saved properties and search-as-you-move arrive with it. The map and the properties below are examples for private review."
      listings={showDemo ? [...exampleListings, ...sampleListings] : []}
      disclaimers={showDemo ? [exampleAttribution.disclaimer, sampleAttribution.disclaimer] : []}
      placesHref="/places/florida-keys/"
    />
  );
}
