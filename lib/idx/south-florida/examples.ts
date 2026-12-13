import type { Attribution, Listing } from "../shared/types";

// REAL PROPERTIES LISTED BY OTHER BROKERAGES, used only on the protected preview to
// test layout, map and tools. Facts were read from public pages and are unverified.
// No listing photograph or listing description is copied. Anything not found is left
// empty rather than guessed. Remove before any public launch.

const checked = "2026-12-12T10:45:00-05:00";
const ai = "AI-generated sample image. It is not a photograph of this property.";
const img = (slug: string, alt: string) => [
  { url: `https://res.cloudinary.com/jhlnq5h5/image/upload/f_auto,q_auto,w_1600/jpmp-real-estate/properties/${slug}/ai-sample-hero`, alt },
];

export const exampleListings: Listing[] = [
  {
    feed: "south-florida",
    listingId: "EXAMPLE-SF-0001",
    slug: "7107-sw-63rd-ave-south-miami",
    isExample: true,
    status: "Example, not verified",
    price: 2675000,
    address: "7107 SW 63rd Ave",
    locality: "South Miami",
    communityHref: "/places/south-florida/south-miami/",
    headline: "7107 SW 63rd Ave",
    propertyType: "Single-family home",
    bedrooms: 4,
    bathrooms: 3.5,
    livingAreaSqFt: 2651,
    lotSizeSqFt: 10725,
    yearBuilt: 2026,
    description:
      "A newly built single-storey home with a pool in the Royal Palm Villas section of South Miami. This wording is ours, written from the public facts below for the layout review. The listing broker's own description is not reproduced.",
    highlights: ["Built 2026", "One storey", "Pool", "Royal Palm Villas"],
    features: { Subdivision: "Royal Palm Villas", Storeys: "One", Pool: "Yes", "MLS number (unverified)": "A12050583" },
    images: img("7107-sw-63rd-ave-south-miami", "AI-generated sample image of a new single-storey modern home. Not this property."),
    imageNote: ai,
    photoBriefs: ["Front elevation and drive", "Pool and terrace", "Kitchen", "Primary suite"],
    listingOffice: "Compass Florida (as shown on public pages)",
    sourceUrl: "https://www.realtor.com/realestateandhomes-detail/7107-SW-63rd-Ave_South-Miami_FL_33143_M69851-47653",
    factsAsOf: "Read from third-party listing pages dated July 2026. One page showed $2,545,000, so the price may have changed. Lot size from the county record.",
    lat: 25.7052,
    lng: -80.2951,
    approximateLocation: true,
    sourceUpdatedAt: checked,
    fetchedAt: checked,
  },
  {
    feed: "south-florida",
    listingId: "EXAMPLE-SF-0002",
    slug: "6731-sw-64th-ave-south-miami",
    isExample: true,
    status: "Example, not verified",
    price: 5625000,
    address: "6731 SW 64th Ave",
    locality: "South Miami",
    communityHref: "/places/south-florida/south-miami/",
    headline: "6731 SW 64th Ave",
    propertyType: "Single-family home",
    bedrooms: 4,
    bathrooms: 4.5,
    description:
      "A four-bedroom home in the Cocoplum Terrace section of South Miami. Living area, lot size, year built and listing office were not found in public sources and are left blank. This wording is ours. The listing broker's own description is not reproduced.",
    highlights: ["Cocoplum Terrace"],
    features: { Subdivision: "Cocoplum Terrace" },
    images: img("6731-sw-64th-ave-south-miami", "AI-generated sample image of a contemporary estate home. Not this property."),
    imageNote: ai,
    photoBriefs: ["Front elevation", "Pool and terrace", "Great room", "Primary suite"],
    listingOffice: "Not confirmed",
    sourceUrl: "https://www.realtor.com/realestateandhomes-detail/6731-SW-64th-Ave_South-Miami_FL_33143_M69574-21792",
    factsAsOf: "Price, bedrooms and bathrooms read from one third-party summary table. Nothing else was found.",
    lat: 25.7086,
    lng: -80.2967,
    approximateLocation: true,
    sourceUpdatedAt: checked,
    fetchedAt: checked,
  },
];

export const exampleAttribution: Attribution = {
  feed: "south-florida",
  disclaimer:
    "Example for private review only. No listing feed is connected. This is not an advertisement or an offer, and the property is not listed by James and Miriam Papagno or Brown Harris Stevens. Facts are unverified and may be out of date.",
  copyright: "",
  lastRefreshed: checked,
};
