import type { Metadata } from "next";
import "../../home.css";
import "../../home-cs01.css";
import "../../advisory.css";
import "../../agent.css";
import { EditorialHero, PersonalConsultation, Perspective360 } from "@/components/home";
import { FloridaJourney, StoryBand, TwoPerspectives } from "@/components/story";
import { ourStory } from "@/content/ourStory";
import perspective360 from "@/content/perspective360.json";
import seo from "@/content/seo/our-story.json";
import type { Discipline } from "@/content/types";
import { breadcrumb, brokerageNode, ids, personNode, teamNode } from "@/lib/schema";

// OUR STORY (CS-04). Seven sections composed from content/ourStory.ts. The 360° section is the
// CS-01 component with its approved twelve explanations, not a copy.

export const metadata: Metadata = {
  title: { absolute: seo.title },
  description: seo.description,
  alternates: { canonical: seo.canonicalPath },
  openGraph: { type: "website", title: seo.title, description: seo.description, url: seo.canonicalPath },
  // In review until James and Miriam approve the narrative.
  ...(ourStory.publicationState === "approved" ? {} : { robots: { index: false, follow: false } }),
};

const url = `${seo.productionOrigin}${seo.canonicalPath}`;
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "AboutPage", "@id": `${url}#about`, url, name: seo.title, description: seo.description, inLanguage: "en-US", isPartOf: { "@id": ids.website }, about: { "@id": ids.team } },
    teamNode,
    personNode("james"),
    personNode("miriam"),
    brokerageNode,
    breadcrumb([
      { name: "Home", path: "/" },
      { name: "Our Story", path: seo.canonicalPath },
    ]),
  ],
};

export default function OurStoryPage() {
  return (
    <>
      <EditorialHero content={ourStory.hero} breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Story" }]} />
      <TwoPerspectives content={ourStory.perspectives} />
      <FloridaJourney content={ourStory.journey} />
      <Perspective360 content={ourStory.perspective360} disciplines={perspective360.disciplines as Discipline[]} />
      <StoryBand content={ourStory.connects} ctas={ourStory.connects.ctas} />
      <StoryBand content={ourStory.lifeChanges} tone="ivory" ctas={ourStory.lifeChanges.ctas} />
      <PersonalConsultation content={ourStory.consultation} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
