import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Motion } from "@/components/Motion";
import { domains, site } from "@/lib/site";

const indexable = process.env.SITE_INDEXABLE === "true";

export const metadata: Metadata = {
  // Canonical and share links resolve against the production address, not a preview address.
  metadataBase: new URL(domains.origin),
  title: {
    default: `${site.team} | ${site.descriptor} | ${site.brokerage}`,
    template: `%s | ${site.team} | ${site.brokerage}`,
  },
  description:
    "James & Miriam Papagno, Brown Harris Stevens. Real estate in South Florida, the Florida Keys, Sanibel, Captiva, North Captiva and Useppa Island.",
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Motion />
      </body>
    </html>
  );
}
