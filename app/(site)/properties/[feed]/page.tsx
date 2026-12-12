import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Holding } from "@/components/Holding";

// Holding pages for the two independent property searches. No feed is connected.

const feeds: Record<string, { title: string; summary: string }> = {
  "south-florida": {
    title: "South Florida Properties",
    summary: "The South Florida property search is not connected yet. It will run on its own listing source, separate from the Florida Keys.",
  },
  "florida-keys": {
    title: "Florida Keys Properties",
    summary: "The Florida Keys property search is not connected yet. It will run on its own listing source, separate from South Florida.",
  },
};

type Params = { feed: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.keys(feeds).map((feed) => ({ feed }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { feed } = await params;
  const f = feeds[feed];
  return f ? { title: f.title, description: f.summary, robots: { index: false, follow: false } } : {};
}

export default async function FeedHolding({ params }: { params: Promise<Params> }) {
  const { feed } = await params;
  const f = feeds[feed];
  if (!f) notFound();
  return <Holding eyebrow="Properties · In development" title={f.title} summary={f.summary} />;
}
