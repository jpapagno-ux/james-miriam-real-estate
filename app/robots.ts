import type { MetadataRoute } from "next";
import { domains } from "@/lib/site";

// Crawling stays closed until launch is explicitly approved (SITE_INDEXABLE=true in production only).
export default function robots(): MetadataRoute.Robots {
  const indexable = process.env.SITE_INDEXABLE === "true";
  return {
    ...(indexable ? { sitemap: `${domains.origin}/sitemap.xml`, host: domains.origin } : {}),
    rules: indexable ? [{ userAgent: "*", allow: "/", disallow: ["/api/", "/studio/"] }] : [{ userAgent: "*", disallow: "/" }],
  };
}
