import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Holding } from "@/components/Holding";
import { communitiesIn, regionBySlug, regions } from "@/lib/places";

type Params = { region: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return regions.map((r) => ({ region: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { region } = await params;
  const r = regionBySlug(region);
  return r ? { title: r.name, description: r.character, robots: { index: false, follow: false } } : {};
}

export default async function RegionHolding({ params }: { params: Promise<Params> }) {
  const { region } = await params;
  const r = regionBySlug(region);
  if (!r) notFound();
  return (
    <Holding eyebrow="Places · In development" title={r.name} summary={r.character}>
      <ul className="fineprint" style={{ fontSize: "1.05rem", listStyle: "none", padding: 0, margin: "0 0 28px" }}>
        {communitiesIn(r.slug).map((c) => (
          <li key={c.slug}>
            <Link href={`/places/${c.region}/${c.slug}/`}>{c.name}</Link>
          </li>
        ))}
      </ul>
    </Holding>
  );
}
