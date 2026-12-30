import { showIslanders } from "@/lib/release";
import { pendingSections } from "@/lib/site";

// A link is shown only when its page is built. A null address means no route exists yet.
// A route still on a holding page counts as not built. When a page is built and leaves
// pendingSections, every link to it appears without further edits (CS-04: "links to pending
// routes must be gated").
export function isBuilt(href: string | null): href is string {
  if (!href) return false;
  const parts = href.split("/").filter(Boolean);
  if (parts[0] === "islanders-home" && !showIslanders) return false;
  // Only a section's own index can be a holding page; deeper pages are real routes.
  return !(parts.length === 1 && parts[0]! in pendingSections);
}
