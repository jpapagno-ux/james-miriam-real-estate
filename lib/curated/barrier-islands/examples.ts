import type { Attribution, Listing } from "../../idx/shared/types";

// The Gulf Coast islands have no listing feed. Properties here are entered by hand, and
// only with a recorded permission to advertise (decision D-03a).
// THESE TWO ARE REAL PROPERTIES LISTED BY OTHER BROKERAGES, used only on the protected
// preview to test layout, map and tools. Facts are unverified. No listing photograph or
// listing description is copied. Remove before any public launch.

const checked = "2026-12-12T10:45:00-05:00";
const ai = "AI-generated sample image. It is not a photograph of this property.";
const img = (slug: string, alt: string) => [
  { url: `https://res.cloudinary.com/jhlnq5h5/image/upload/f_auto,q_auto,w_1600/jpmp-real-estate/properties/${slug}/ai-sample-hero`, alt },
];

export const exampleListings: Listing[] = [
  {
    feed: "barrier-islands",
    listingId: "EXAMPLE-BI-0001",
    slug: "16861-captiva-dr-captiva",
    isExample: true,
    status: "Example, not verified",
    price: null,
    address: "16861 Captiva Dr",
    locality: "Captiva",
    communityHref: "/places/barrier-islands/captiva/",
    headline: "16861 Captiva Dr",
    propertyType: "Not confirmed",
    description:
      "No facts for this property were found outside the source listing, which could not be read. Price, size and listing office are left blank until James supplies them. The page is here to test the layout with missing data.",
    highlights: [],
    features: {},
    images: img("16861-captiva-dr-captiva", "AI-generated sample image of a Gulf Gulf Coast island home. Not this property."),
    imageNote: ai,
    photoBriefs: ["Aerial of home, Gulf and bay", "Veranda", "Great room", "Path to the beach"],
    listingOffice: "Not confirmed",
    sourceUrl: "https://www.realtor.com/realestateandhomes-detail/16861-Captiva-Dr_Captiva_FL_33924_M63444-50474",
    factsAsOf: "No public facts found.",
    lat: 26.53,
    lng: -82.1915,
    approximateLocation: true,
    sourceUpdatedAt: checked,
    fetchedAt: checked,
  },
  {
    feed: "barrier-islands",
    listingId: "EXAMPLE-BI-0002",
    slug: "105-useppa-island-b-useppa-island",
    isExample: true,
    status: "Example, not verified",
    price: null,
    address: "105 Useppa Island, Unit B",
    locality: "Useppa Island",
    communityHref: "/places/barrier-islands/useppa-island/",
    headline: "105 Useppa Island, Unit B",
    propertyType: "Townhome",
    bedrooms: 3,
    bathrooms: 3.5,
    yearBuilt: 1980,
    description:
      "A three-bedroom townhome built in 1980 on Useppa Island, which is reached by boat. Public pages disagree on the price and the living area, so both are left blank until James confirms which listing this is. This wording is ours. The listing broker's own description is not reproduced.",
    highlights: ["Built 1980", "Boat access only"],
    features: { Access: "By boat" },
    images: img("105-useppa-island-b-useppa-island", "AI-generated sample image of an Old Florida island townhome. Not this property."),
    imageNote: ai,
    photoBriefs: ["Exterior and porches", "View to the sound", "Living room", "Island footpath"],
    listingOffice: "Not confirmed",
    sourceUrl: "https://www.realtor.com/realestateandhomes-detail/105-Useppa-Is-B_Captiva_FL_33924_M64090-59043",
    factsAsOf: "Two different public listings were found for this address ($1,250,000 at 1,850 sq ft, and $1,150,000 at 1,641 sq ft for Unit B). Neither is shown as fact.",
    lat: 26.6617,
    lng: -82.213,
    approximateLocation: true,
    sourceUpdatedAt: checked,
    fetchedAt: checked,
  },
];

export const exampleAttribution: Attribution = {
  feed: "barrier-islands",
  disclaimer:
    "Example for private review only. The Gulf Coast islands have no listing feed; properties here are entered by hand with a recorded permission. This is not an advertisement or an offer, and the property is not listed by James and Miriam Papagno or Brown Harris Stevens. Facts are unverified and may be out of date.",
  copyright: "",
  lastRefreshed: checked,
};
