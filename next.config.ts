import type { NextConfig } from "next";

// The site stays out of search engines until launch is approved.
// Set SITE_INDEXABLE=true in the production environment only, and only on explicit approval.
const indexable = process.env.SITE_INDEXABLE === "true";

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  // DA-01 §2. One site, one canonical address. Every other host redirects to a fixed,
  // known target on https://papagnoteam.com. Query strings (UTM tags) are carried over.
  // These rules do nothing until the hosts are connected in Vercel and DNS, which needs approval.
  async redirects() {
    const origin = "https://papagnoteam.com";
    const host = (value: string) => [{ type: "host" as const, value }];
    return [
      // Short advisor addresses from DA-01 now lead to the Our Story profile pages (CS-04).
      { source: "/james", destination: "/our-story/james-papagno/", permanent: true },
      { source: "/miriam", destination: "/our-story/miriam-papagno/", permanent: true },
      { source: "/:path*", has: host("james.papagnoteam.com"), destination: `${origin}/our-story/james-papagno/`, permanent: true },
      { source: "/:path*", has: host("miriam.papagnoteam.com"), destination: `${origin}/our-story/miriam-papagno/`, permanent: true },
      // Whole-site hosts keep the path. At launch the same redirect is also set on the domain
      // in Vercel, which keeps the closing slash; this rule is the backstop.
      ...["www.papagnoteam.com", "papagno.team", "www.papagno.team"].map((h) => ({ source: "/:path*", has: host(h), destination: `${origin}/:path*`, permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...(indexable ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
