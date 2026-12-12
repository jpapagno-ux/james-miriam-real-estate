import type { FeedId } from "../shared/types";

// South Florida feed. Not connected.
// Nothing in this folder may import from ../florida-keys (enforced by tests/feed-separation.test.ts).
export const feed: FeedId = "south-florida";
export const connected = false;
