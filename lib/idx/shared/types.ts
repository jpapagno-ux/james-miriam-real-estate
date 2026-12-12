// The one listing shape both feeds normalize to. `feed` is required so that
// source identity can never be dropped between an MLS and the page.
// No adapter is implemented yet: each waits for its MLS licence and written rules.

export type FeedId = "south-florida" | "florida-keys";

export type Attribution = {
  feed: FeedId;
  disclaimer: string;
  copyright: string;
  lastRefreshed: string; // ISO timestamp reported by the feed
};

export type Listing = {
  feed: FeedId;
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
};

export type SearchResult = { listings: Listing[]; nextCursor: string | null; attribution: Attribution };

export interface IdxAdapter {
  readonly feed: FeedId;
  search(filters: Record<string, string | number>, cursor?: string): Promise<SearchResult>;
  getListing(listingId: string): Promise<Listing | null>;
  getAttribution(): Promise<Attribution>;
  health(): Promise<{ ok: boolean; lastRefreshed: string | null }>;
}
