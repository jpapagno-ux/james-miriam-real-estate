import type { Metadata } from "next";
import Link from "next/link";
import "../../agent.css";
import { indexPages } from "@/lib/site";
import { areas } from "@/lib/areas";

const items = Object.values(areas).map((a) => ({ name: `${a.name} Properties`, href: a.href, note: null as string | null }));

// Index page: a plain list of the three areas, from the shared area records. No new copy.
const page = indexPages.properties;

export const metadata: Metadata = {
  title: page.title,
  description: page.summary,
  alternates: { canonical: "/properties/" },
};

export default function IndexPage() {
  return (
    <section className="section">
      <div className="wrap">
        <h1>{page.title}</h1>
        <p className="lede">{page.summary}</p>
        <ul className="agent-links">
          {items.map((i) => (
            <li key={i.href}>
              <Link href={i.href}>{i.name}</Link>
              {i.note ? <span>{i.note}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
