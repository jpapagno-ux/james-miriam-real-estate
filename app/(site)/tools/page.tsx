import type { Metadata } from "next";
import Link from "next/link";
import { toolDisclaimer, tools } from "@/lib/calculators/definitions";

export const metadata: Metadata = {
  title: "Tools of the Trade™: Florida Real Estate Calculators",
  description:
    "Four transparent calculators for Florida buyers, sellers and investors: home ownership cost, seller net proceeds, investment return and island ownership cost.",
  alternates: { canonical: "/tools/" },
};

export default function ToolsPage() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Tools of the Trade™</p>
        <h1>Run the numbers first.</h1>
        <p className="lede">
          Each tool answers one question with arithmetic you can see. Every assumption is on the page and every figure
          can be changed. Nothing here is hidden, estimated by a model or stored.
        </p>
        <div className="grid two" style={{ marginTop: 36 }}>
          {tools.map((t) => (
            <Link key={t.slug} href={`/tools/${t.slug}/`} className="card">
              <h2>{t.title}</h2>
              <p>{t.question}</p>
              <span className="more">Open the tool</span>
            </Link>
          ))}
        </div>
        <p className="notice" style={{ marginTop: 40 }}>
          {toolDisclaimer}
        </p>
      </div>
    </section>
  );
}
