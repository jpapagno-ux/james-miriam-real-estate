import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Holding } from "@/components/Holding";
import { showIslanders } from "@/lib/release";
import { pendingSections } from "@/lib/site";

// Holding pages for top-level routes that are in the registry but not yet built.
// Each is replaced by its own route folder in the stage that builds it.

type Params = { section: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.keys(pendingSections)
    .filter((section) => showIslanders || section !== "islanders-home")
    .map((section) => ({ section }));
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
  return <Holding title={s.title} summary={s.summary} />;
}
