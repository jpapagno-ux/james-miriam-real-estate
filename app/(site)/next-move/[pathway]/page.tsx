import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../../../home.css";
import "../../../home-cs01.css";
import "../../../advisory.css";
import "../../../next-move.css";
import { CapitalView, FaqList } from "@/components/advisory";
import { EditorialHero, PersonalConsultation } from "@/components/home";
import { Byline, OtherPathways, TransitionBody } from "@/components/nextmove";
import { nextMove, pathwayCards, transitionBySlug, transitions } from "@/content/nextMove";
import seoFile from "@/content/seo/next-move.json";
import { toolBySlug } from "@/lib/calculators/definitions";
import { breadcrumb, ids } from "@/lib/schema";
import { site } from "@/lib/site";

// ONE PATHWAY (CS-05): direct answer, decision factors, options and tradeoffs, local
// questions, related calculators, questions and a private consultation. Only the six
// approved slugs exist: anything else, including the later assessment route, is not found.

type Params = { pathway: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return transitions.map((t) => ({ pathway: t.slug }));
}

const seoFor = (path: string) => seoFile.pages.find((p) => p.route === path)!;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { pathway } = await params;
  const t = transitionBySlug(pathway);
  if (!t) return {};
  const seo = seoFor(t.canonicalPath);
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: seo.canonicalPath },
    openGraph: { type: "article", title: seo.title, description: seo.description },
    ...(t.publicationState === "approved" ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function PathwayPage({ params }: { params: Promise<Params> }) {
  const { pathway } = await params;
  const t = transitionBySlug(pathway);
  if (!t) notFound();
  const seo = seoFor(t.canonicalPath);
  const calculators = t.relatedTools.map((slug) => toolBySlug(slug)!).map((c) => ({ _key: c.slug, label: c.title, href: `/tools/${c.slug}/` }));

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
        ...(t.reviewedAt ? { dateModified: t.reviewedAt } : {}),
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Next Move", path: nextMove.canonicalPath },
        { name: t.title, path: seo.canonicalPath },
      ]),
    ],
  };

  return (
    <>
      {/* 01 — Title and direct answer */}
      <EditorialHero
        content={{ heading: t.title, body: [t.directAnswer], ctas: [t.cta], media: { _key: `${t.slug}-hero`, brief: "Authorized photograph to be supplied", ratio: "wide" } }}
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Next Move", href: nextMove.canonicalPath }, { label: t.title }]}
      />
      {/* 02 — Decision factors, options and tradeoffs, local questions, related pages */}
      <TransitionBody content={t} labels={nextMove.labels} />
      {/* 03 — Existing calculators that bear on this decision */}
      {calculators.length > 0 ? <CapitalView content={{ _key: "capital", heading: nextMove.labels.tools, body: [], tools: calculators, media: nextMove.tools.media }} /> : null}
      {/* 04 — Questions */}
      <FaqList heading={nextMove.labels.faqs} items={t.faqs} />
      <Byline label={nextMove.labels.byline} authors={t.authors} brokerage={site.brokerage} reviewedAt={t.reviewedAt} />
      {/* 05 — Private consultation */}
      <PersonalConsultation content={{ ...nextMove.consultation, cta: t.cta }} />
      <OtherPathways label={nextMove.labels.others} pathways={pathwayCards} current={t.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </>
  );
}
