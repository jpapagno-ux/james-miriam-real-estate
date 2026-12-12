// The one listing shape both feeds normalize to. `feed` is required so that
// source identity can never be dropped between an MLS and the page.
// No adapter is implemented yet: each waits for its MLS licence and written rules.

export type FeedId = "south-florida" | "florida-keys";

// An area a listing is shown under. The two feeds are licensed MLS sources. The barrier
// islands have no feed: properties there are curated by hand, one permission at a time.
export type AreaId = FeedId | "barrier-islands";

export type Attribution = {
  feed: AreaId;
  disclaimer: string;
  copyright: string;
  lastRefreshed: string; // ISO timestamp reported by the feed
};

export type Listing = {
  feed: AreaId;
  listingId: string; // exactly as issued by the MLS
  status: string;
  price: number | null;
  address: string | null;
  features: Record<string, string | number | boolean>;
  images: { url: string; alt: string }[];
  listingOffice: string;
  sourceUpdatedAt: string;
  fetchedAt: string;
  // Presentation fields, normalized from each feed's own field names.
  slug?: string; // address slug used in the URL, before the listing ID
  headline?: string;
  locality?: string; // city or island
  communityHref?: string; // the matching community guide on this site
  propertyType?: string;
  bedrooms?: number;
  bathrooms?: number;
  livingAreaSqFt?: number;
  lotSizeSqFt?: number;
  yearBuilt?: number;
  description?: string;
  highlights?: string[];
  photoBriefs?: string[]; // stand-ins until feed photography is authorized
  // True only for the invented examples used to review the design. A sample is never
  // a real property and is never shown once a licensed feed is connected.
  isSample?: boolean;
  // True for a real property listed by another brokerage, used only on the protected
  // preview to test layout, map and tools. Facts are unverified, no listing photograph or
  // listing description is copied, and the entry is removed before any public launch.
  isExample?: boolean;
  sourceUrl?: string; // where the property is publicly listed
  factsAsOf?: string; // plain-language note on where and when the facts were read
  lat?: number;
  lng?: number;
  approximateLocation?: boolean; // the pin is an estimate, not the parcel
  imageNote?: string; // caption shown with every image, e.g. that it is AI-generated
};

export type SearchResult = { listings: Listing[]; nextCursor: string | null; attribution: Attribution };

// The URL segment for a listing: address slug, then the listing ID.
export const listingParam = (l: Listing) => `${l.slug}-${l.listingId.toLowerCase()}`;
export const findByParam = (list: Listing[], param: string) => list.find((l) => listingParam(l) === param);

export interface IdxAdapter {
  readonly feed: FeedId;
  search(filters: Record<string, string | number>, cursor?: string): Promise<SearchResult>;
  getListing(listingId: string): Promise<Listing | null>;
  getAttribution(): Promise<Attribution>;
  health(): Promise<{ ok: boolean; lastRefreshed: string | null }>;
}
