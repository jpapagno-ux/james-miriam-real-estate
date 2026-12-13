import type { FeedId } from "../shared/types";

// Florida Keys feed. Not connected.
// Nothing in this folder may import from ../south-florida (enforced by tests/feed-separation.test.ts).
export const feed: FeedId = "florida-keys";
export const connected = false;
