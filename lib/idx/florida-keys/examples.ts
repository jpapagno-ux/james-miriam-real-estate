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
    feed: "florida-keys",
    listingId: "EXAMPLE-FK-0001",
    slug: "142-harbor-dr-tavernier",
    isExample: true,
    status: "Example, not verified",
    price: null,
    address: "142 Harbor Dr",
    locality: "Tavernier",
    headline: "142 Harbor Dr",
    propertyType: "Not confirmed",
    description:
      "No facts for this property were found outside the source listing, which could not be read. Price, size and listing office are left blank until James supplies them. The page is here to test the layout with missing data.",
    highlights: [],
    features: {},
    images: img("142-harbor-dr-tavernier", "AI-generated sample image of a canal-front Keys home. Not this property."),
    imageNote: ai,
    photoBriefs: ["Aerial of house and canal", "Dock", "Great room", "Porch"],
    listingOffice: "Not confirmed",
    sourceUrl: "https://www.realtor.com/realestateandhomes-detail/142-Harbor-Dr_Tavernier_FL_33070_M67307-10838",
    factsAsOf: "No public facts found.",
    lat: 25.0115,
    lng: -80.5151,
    approximateLocation: true,
    sourceUpdatedAt: checked,
    fetchedAt: checked,
  },
  {
    feed: "florida-keys",
    listingId: "EXAMPLE-FK-0002",
    slug: "84961-old-hwy-lot-18-islamorada",
    isExample: true,
    status: "Example, not verified",
    price: 999000,
    address: "84961 Old Hwy, Lot 18",
    locality: "Islamorada",
    communityHref: "/places/florida-keys/islamorada/",
    headline: "84961 Old Hwy, Lot 18",
    propertyType: "Single-family home",
    bedrooms: 2,
    bathrooms: 2,
    description:
      "A two-bedroom home on Windley Key in Islamorada, in a community with a monthly association fee. This wording is ours, written from the public facts below for the layout review. The listing broker's own description is not reproduced.",
    highlights: ["Windley Key", "Association: $149 a month", "Flood zone AE"],
    features: { Island: "Windley Key", "Association fee": "$149 a month", "Flood zone": "AE", "MLS number (unverified)": "618847" },
    images: img("84961-old-hwy-lot-18-islamorada", "AI-generated sample image of an oceanfront Keys cottage. Not this property."),
    imageNote: ai,
    photoBriefs: ["Aerial of home and shoreline", "Porch to the water", "Living room", "Community dock"],
    listingOffice: "Berkshire Hathaway HomeServices Keys Real Estate, Islamorada (as shown on public pages)",
    sourceUrl: "https://www.realtor.com/realestateandhomes-detail/84961-Old-Hwy-Lot-18_Islamorada_FL_33036_M57711-80656",
    factsAsOf: "Read from a third-party listing page last updated 30 May 2026. Price and status may have changed.",
    lat: 24.9507,
    lng: -80.595,
    approximateLocation: true,
    sourceUpdatedAt: checked,
    fetchedAt: checked,
  },
];

export const exampleAttribution: Attribution = {
  feed: "florida-keys",
  disclaimer:
    "Example for private review only. No listing feed is connected. This is not an advertisement or an offer, and the property is not listed by James and Miriam Papagno or Brown Harris Stevens. Facts are unverified and may be out of date.",
  copyright: "",
  lastRefreshed: checked,
};
