import type { Metadata } from "next";
import { AreaProperties } from "@/components/AreaProperties";
import { exampleAttribution, exampleListings } from "@/lib/curated/barrier-islands/examples";

// Florida Gulf Coast Islands properties. There is no listing feed for these islands: properties are
// entered by hand with a recorded permission. This file imports only the curated source.

export const metadata: Metadata = {
  title: "Florida Gulf Coast Islands Properties",
  description: "Homes on Sanibel, Captiva, North Captiva and Useppa Island, chosen by hand. These islands have no listing feed on this site.",
  alternates: { canonical: "/properties/barrier-islands/" },
  robots: { index: false, follow: false },
};

export default function AreaPage() {
  return (
    <AreaProperties
      area="barrier-islands"
      intro="Homes on Sanibel, Captiva, North Captiva and Useppa Island, chosen by hand. These islands have no listing feed on this site."
      notice="No Gulf Coast island property is advertised here yet. Each one needs a recorded permission first. The map and the two properties below are examples for private review."
      listings={[...exampleListings]}
      disclaimers={[exampleAttribution.disclaimer]}
      placesHref="/places/barrier-islands/"
    />
  );
}
