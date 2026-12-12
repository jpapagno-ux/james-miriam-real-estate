import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator } from "@/components/Calculator";
import { toolBySlug, toolDisclaimer, tools } from "@/lib/calculators/definitions";
import { site } from "@/lib/site";

type Params = { tool: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return tools.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = toolBySlug(slug);
  if (!tool) return {};
  return {
    title: `${tool.title} Calculator`,
    description: tool.answer,
    alternates: { canonical: `/tools/${tool.slug}/` },
  };
}

export default async function ToolPage({ params }: { params: Promise<Params> }) {
  const { tool: slug } = await params;
  const tool = toolBySlug(slug);
  if (!tool) notFound();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.title} Calculator`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    description: tool.answer,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    provider: { "@type": "RealEstateAgent", name: site.team, parentOrganization: { "@type": "Organization", name: site.brokerage } },
  };

  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">
          <Link href="/tools/">Tools of the Trade™</Link>
        </p>
        <h1>{tool.title}</h1>
        <h2 style={{ maxWidth: 720 }}>{tool.question}</h2>
        <p className="lede">{tool.answer}</p>

        <div style={{ marginTop: 40 }}>
          <Calculator slug={tool.slug} />
        </div>

        <div style={{ marginTop: 48 }}>
          <hr className="rule" />
          <h2>What this does not include</h2>
          <ul className="fineprint">
            {tool.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <p className="notice">{toolDisclaimer}</p>
          <div className="actions">
            <Link href="/contact/" className="button">
              Talk it through with James &amp; Miriam
            </Link>
            <Link href="/tools/" className="button ghost">
              All tools
            </Link>
          </div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </section>
  );
}
