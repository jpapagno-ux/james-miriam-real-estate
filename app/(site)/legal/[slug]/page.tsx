import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { legalPages } from "@/lib/site";

// Policy text is supplied and approved by the brokerage. Nothing is drafted here.

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.keys(legalPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const title = legalPages[slug];
  return title ? { title, robots: { index: false, follow: false } } : {};
}

export default async function LegalPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const title = legalPages[slug];
  if (!title) notFound();
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Legal</p>
        <h1>{title}</h1>
        <p className="notice">
          The approved text for this page has not been supplied yet. It will be published here once Brown Harris
          Stevens has reviewed it.
        </p>
      </div>
    </section>
  );
}
