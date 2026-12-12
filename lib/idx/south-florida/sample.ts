import type { Attribution, Listing } from "../shared/types";

// AN INVENTED EXAMPLE. Not a real property, address, price or listing office.
// It exists so the property page design can be reviewed before the South Florida
// feed is licensed, and is removed when the feed is connected.

export const sampleListings: Listing[] = [
  {
    feed: "south-florida",
    listingId: "SAMPLE-SF-0001",
    slug: "sample-bayfront-residence-miami",
    isSample: true,
    status: "Sample",
    price: 4850000,
    address: "Address shown here",
    locality: "Miami",
    communityHref: "/places/south-florida/miami/",
    headline: "Sample Bayfront Residence",
    propertyType: "Single-family home, waterfront",
    bedrooms: 4,
    bathrooms: 4.5,
    livingAreaSqFt: 4200,
    lotSizeSqFt: 11500,
    yearBuilt: 2019,
    description:
      "This is where the listing’s approved description will appear, exactly as supplied by the listing broker through the South Florida feed. The text here is a stand-in written to show length and layout: two or three short paragraphs covering the setting, the architecture, the principal rooms and the outdoor spaces.",
    highlights: ["Open bay frontage", "Private dock", "Pool and summer kitchen", "Impact windows and doors", "Two-car garage", "Elevator"],
    features: { Waterfront: "Bay", "Dock": "Yes", Pool: "Yes", Garage: "2 cars", "Flood zone": "From public records", Association: "None" },
    photoBriefs: ["Exterior from the water", "Living room toward the bay", "Kitchen", "Primary suite", "Pool terrace at dusk"],
    images: [],
    listingOffice: "Listing office name appears here",
    sourceUpdatedAt: "2026-12-12T09:00:00-05:00",
    fetchedAt: "2026-12-12T09:15:00-05:00",
  },
];

export const sampleAttribution: Attribution = {
  feed: "south-florida",
  disclaimer:
    "The South Florida MLS disclaimer, copyright line and logo appear here exactly as that MLS requires. No listing feed is connected to this preview.",
  copyright: "Copyright line supplied by the MLS",
  lastRefreshed: "2026-12-12T09:15:00-05:00",
};

export const findSample = (param: string) => sampleListings.find((l) => `${l.slug}-${l.listingId.toLowerCase()}` === param);
export const sampleParam = (l: Listing) => `${l.slug}-${l.listingId.toLowerCase()}`;
