import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Holding } from "@/components/Holding";
import { communities, regionBySlug } from "@/lib/places";

type Params = { region: string; community: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return communities.map((c) => ({ region: c.region, community: c.slug }));
}

const find = (p: Params) => communities.find((c) => c.region === p.region && c.slug === p.community);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const c = find(await params);
  return c ? { title: c.name, description: c.line, robots: { index: false, follow: false } } : {};
}

export default async function CommunityHolding({ params }: { params: Promise<Params> }) {
  const c = find(await params);
  if (!c) notFound();
  const region = regionBySlug(c.region);
  return (
    <Holding
      eyebrow={`${region?.name ?? "Places"} · In development`}
      title={c.name}
      summary={c.personal ? `${c.line} ${c.personal}` : c.line}
    />
  );
}
