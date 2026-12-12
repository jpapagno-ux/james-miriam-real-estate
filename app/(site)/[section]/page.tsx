import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pendingSections, site } from "@/lib/site";

// Holding pages for routes that are in the registry but not yet built.
// Each is replaced by its own route folder in the session that builds it.

type Params = { section: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.keys(pendingSections).map((section) => ({ section }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { section } = await params;
  const s = pendingSections[section];
  return s ? { title: s.title, description: s.summary, robots: { index: false, follow: false } } : {};
}

export default async function PendingSection({ params }: { params: Promise<Params> }) {
  const { section } = await params;
  const s = pendingSections[section];
  if (!s) notFound();
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">In development</p>
        <h1>{s.title}</h1>
        <p className="lede">{s.summary}</p>
        <p className="notice">
          This page is being built. To speak with James &amp; Miriam now, call{" "}
          <a href={site.contact.phoneHref}>{site.contact.phone}</a> or email{" "}
          <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
        </p>
        <div className="actions">
          <Link href="/tools/" className="button">
            Tools of the Trade™
          </Link>
          <Link href="/" className="button ghost">
            Home
          </Link>
        </div>
      </div>
    </section>
  );
}
