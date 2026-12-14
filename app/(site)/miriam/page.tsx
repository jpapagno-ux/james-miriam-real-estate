import type { Metadata } from "next";
import "../../agent.css";
import { AgentProfile } from "@/components/agent/AgentProfile";
import { agents } from "@/content/agents";

const agent = agents.miriam;

// Advisor page (DA-01). miriam.papagnoteam.com redirects here; this address is the canonical one.
export const metadata: Metadata = {
  title: { absolute: agent.seo.title },
  description: agent.seo.description,
  alternates: { canonical: agent.path },
  openGraph: { type: "profile", title: agent.seo.title, description: agent.seo.description, url: agent.path },
  // Kept out of search until the biography and details are approved.
  ...(agent.publicationState === "approved" ? {} : { robots: { index: false, follow: false } }),
};

export default function Page() {
  return <AgentProfile agent={agent} />;
}
