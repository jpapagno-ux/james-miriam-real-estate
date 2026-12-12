import Link from "next/link";
import { site } from "@/lib/site";

// A holding page for a route that is in the registry but not yet built.
// It states plainly that the page is in development and invents nothing.
export function Holding({
  eyebrow = "In development",
  title,
  summary,
  children,
}: {
  eyebrow?: string;
  title: string;
  summary: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="lede">{summary}</p>
        {children}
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
