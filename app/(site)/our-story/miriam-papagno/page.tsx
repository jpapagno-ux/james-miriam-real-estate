import type { Metadata } from "next";
import "../../../home.css";
import "../../../home-cs01.css";
import "../../../advisory.css";
import "../../../agent.css";
import { AgentProfile } from "@/components/agent/AgentProfile";
import { agents } from "@/content/agents";

const agent = agents.miriam;

// Advisor profile (DA-01, CS-04). miriam.papagnoteam.com and /miriam redirect here; this is the canonical address.
export const metadata: Metadata = {
  title: { absolute: agent.seo.title },
  description: agent.seo.description,
  alternates: { canonical: agent.path },
  openGraph: { type: "profile", title: agent.seo.title, description: agent.seo.description, url: agent.path },
  // Kept out of search until the narrative is approved by the person it describes.
  ...(agent.publicationState === "approved" ? {} : { robots: { index: false, follow: false } }),
};

export default function Page() {
  return <AgentProfile agent={agent} />;
}
