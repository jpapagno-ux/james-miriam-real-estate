import type { Metadata } from "next";
import "../../home.css";
import "../../home-cs01.css";
import "../../advisory.css";
import "../../next-move.css";
import { CapitalView } from "@/components/advisory";
import { EditorialHero, PersonalConsultation } from "@/components/home";
import { PathwayGrid, PerspectiveContext } from "@/components/nextmove";
import { nextMove, pathwayCards } from "@/content/nextMove";
import perspective360 from "@/content/perspective360.json";
import seoFile from "@/content/seo/next-move.json";
import { tools } from "@/lib/calculators/definitions";
import { breadcrumb, ids } from "@/lib/schema";

// WHAT'S YOUR NEXT MOVE? (CS-05). Hero, six pathways, the 360° Perspective in brief, the
// four existing calculators and a private consultation, composed from content/nextMove.ts.

const seo = seoFile.pages.find((p) => p.route === nextMove.canonicalPath)!;

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: seo.canonicalPath },
  openGraph: { type: "website", title: seo.title, description: seo.description },
  // In review until the owner accepts it, and no index switch without launch authorization.
  ...(nextMove.publicationState === "approved" ? {} : { robots: { index: false, follow: false } }),
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      url: `${seoFile.productionOrigin}${seo.canonicalPath}`,
      name: seo.title,
      description: seo.description,
      inLanguage: "en-US",
      isPartOf: { "@id": ids.website },
      author: [{ "@id": ids.james }, { "@id": ids.miriam }],
    },
    breadcrumb([
      { name: "Home", path: "/" },
      { name: "Next Move", path: seo.canonicalPath },
    ]),
  ],
};

export default function NextMovePage() {
  return (
    <>
      {/* 01 — Editorial hero */}
      <EditorialHero content={nextMove.hero} breadcrumb={[{ label: "Home", href: "/" }, { label: "Next Move" }]} />
      {/* 02 — Six pathways */}
      <PathwayGrid label={nextMove.labels.pathways} pathways={pathwayCards} />
      {/* 03 — The 360° Perspective */}
      <PerspectiveContext content={nextMove.perspective} disciplines={perspective360.disciplines} />
      {/* 04 — Existing tools. Titles come from the calculators themselves; none is copied. */}
      <CapitalView
        content={{
          _key: "capital",
          heading: nextMove.tools.heading,
          body: nextMove.tools.body,
          tools: tools.map((t) => ({ _key: t.slug, label: t.title, href: `/tools/${t.slug}/` })),
          media: nextMove.tools.media,
        }}
      />
      {/* 05 — Private consultation */}
      <PersonalConsultation content={nextMove.consultation} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
