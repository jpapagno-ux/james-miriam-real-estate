// LAUNCH CLEARANCE (LC-01, authorized by James on 14 December 2026).
// Demonstration content is off unless NEXT_PUBLIC_SHOW_DEMO=true is set for a build:
// the example and sample listings, "private preview" notes and placeholder captions.
// It is off by default so nothing made for private review can reach the public site.
export const showDemo = process.env.NEXT_PUBLIC_SHOW_DEMO === "true";

// THE ISLANDERS HOME (owner instruction, 30 December 2026): "This is a local site, no
// Islanders reference at all for now." Every mention of The Islanders Home is off unless
// NEXT_PUBLIC_SHOW_ISLANDERS=true is set for a build. The content records are kept, so the
// homepage chapter, the menu feature and the links return by changing this one switch.
export const showIslanders = process.env.NEXT_PUBLIC_SHOW_ISLANDERS === "true";
