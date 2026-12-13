import type { Attribution, Listing } from "../shared/types";

// AN INVENTED EXAMPLE. Not a real property, address, price or listing office.
// It exists so the property page design can be reviewed before the Florida Keys
// feed is licensed, and is removed when the feed is connected.

export const sampleListings: Listing[] = [
  {
    feed: "florida-keys",
    listingId: "SAMPLE-FK-0001",
    slug: "sample-oceanside-home-islamorada",
    isSample: true,
    status: "Sample",
    price: 3295000,
    address: "Address shown here",
    locality: "Islamorada",
    communityHref: "/places/florida-keys/islamorada/",
    headline: "Sample Oceanside Home",
    propertyType: "Single-family home, elevated, waterfront",
    bedrooms: 4,
    bathrooms: 3,
    livingAreaSqFt: 2900,
    lotSizeSqFt: 9800,
    yearBuilt: 2016,
    description:
      "This is where the listing’s approved description will appear, exactly as supplied by the listing broker through the Florida Keys feed. The text here is a stand-in written to show length and layout: two or three short paragraphs covering the water, the dockage, the way the house is raised and built, and how it lives day to day.",
    highlights: ["Open-water frontage", "Dock with boat lift", "Elevated concrete construction", "Wraparound porches", "Pool", "Covered parking and storage below"],
    features: { Waterfront: "Ocean side", Dock: "Yes, with lift", Pool: "Yes", Construction: "Concrete, elevated", "Flood zone": "From public records", Association: "None" },
    photoBriefs: ["Aerial of house, dock and flats", "Porch looking to open water", "Great room", "Dock and boat lift", "Pool at first light"],
    images: [],
    listingOffice: "Listing office name appears here",
    sourceUpdatedAt: "2026-12-12T08:40:00-05:00",
    fetchedAt: "2026-12-12T09:15:00-05:00",
  },
];

export const sampleAttribution: Attribution = {
  feed: "florida-keys",
  disclaimer:
    "The Florida Keys MLS disclaimer, copyright line and logo appear here exactly as that MLS requires. No listing feed is connected to this preview.",
  copyright: "Copyright line supplied by the MLS",
  lastRefreshed: "2026-12-12T09:15:00-05:00",
};

export const findSample = (param: string) => sampleListings.find((l) => `${l.slug}-${l.listingId.toLowerCase()}` === param);
export const sampleParam = (l: Listing) => `${l.slug}-${l.listingId.toLowerCase()}`;
