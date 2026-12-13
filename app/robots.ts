import type { MetadataRoute } from "next";

// Crawling stays closed until launch is explicitly approved (SITE_INDEXABLE=true in production only).
export default function robots(): MetadataRoute.Robots {
  const indexable = process.env.SITE_INDEXABLE === "true";
  return {
    rules: indexable ? [{ userAgent: "*", allow: "/", disallow: ["/api/", "/studio/"] }] : [{ userAgent: "*", disallow: "/" }],
  };
}
