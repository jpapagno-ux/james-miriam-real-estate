import type { Metadata } from "next";
import Link from "next/link";
import "../../agent.css";
import { indexPages } from "@/lib/site";
import { regions } from "@/lib/places";

const items = regions.map((r) => ({ name: r.name, href: `/places/${r.slug}/`, note: r.character as string | null }));

// Index page: a plain list of the three areas, from the shared area records. No new copy.
const page = indexPages.places;

export const metadata: Metadata = {
  title: page.title,
  description: page.summary,
  alternates: { canonical: "/places/" },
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
