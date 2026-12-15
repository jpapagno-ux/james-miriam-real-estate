import type { MetadataRoute } from "next";
import { agentList } from "@/content/agents";
import { ourStory } from "@/content/ourStory";
import { tools } from "@/lib/calculators/definitions";
import { domains } from "@/lib/site";

// Only finished, indexable pages, and only on the one canonical address (DA-01 §2, §6).
// Holding pages, example listings and advisor pages still in review are left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/buy/",
    "/sell/",
    "/contact/",
    "/tools/",
    ...tools.map((t) => `/tools/${t.slug}/`),
    ...(ourStory.publicationState === "approved" ? [ourStory.canonicalPath] : []),
    ...agentList.filter((a) => a.publicationState === "approved").map((a) => a.path),
  ];
  return paths.map((p) => ({ url: `${domains.origin}${p}` }));
}
