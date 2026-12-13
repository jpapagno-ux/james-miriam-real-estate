import Link from "next/link";
import { site } from "@/lib/site";
import { tools } from "@/lib/calculators/definitions";

// Disciplines as listed in Master Charter v1.0, section 3.
const disciplines = [
  "Residential real estate",
  "Mortgage lending",
  "Financing structures",
  "Negotiation",
  "Construction",
  "Development",
  "Project sales",
  "Asset management and disposition",
  "Investment properties",
  "Relocation",
  "Complex transactions",
  "Coastal and island ownership",
];

const paths = [
  {
    href: "/buy/",
    title: "Buy",
    body: "See a home the way a lender, a builder and an owner would, before you make an offer.",
  },
  {
    href: "/sell/",
    title: "Sell",
    body: "Extraordinary homes deserve extraordinary strategy: understand, position, present, negotiate, execute.",
  },
  {
    href: "/islanders-home/",
    title: "Island Living",
    body: "The Islanders Home™ starts with daily life, access and ownership. Properties come after.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero on-dark">
        <div className="wrap">
          <p className="eyebrow">
            {site.descriptor} · {site.brokerage}
          </p>
          <h1>{site.brandStatement}</h1>
          <p>
            Real estate from more than one side of the table. James &amp; Miriam Papagno advise buyers and sellers
            across South Florida, the Florida Keys and Florida’s barrier islands.
          </p>
          <div className="actions">
            <Link href="/contact/" className="button">
              Let’s Talk
            </Link>
            <Link href="/tools/" className="button ghost">
              Tools of the Trade™
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <hr className="rule" />
          <h2>Where would you like to start?</h2>
          <div className="grid">
            {paths.map((p) => (
              <Link key={p.href} href={p.href} className="card">
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <span className="more">Explore</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <hr className="rule" />
          <h2>Through the Eyes of Capital™</h2>
          <p className="lede">
            James brings 36 years across the disciplines that decide how a property is financed, built, valued and
            sold. That perspective sits behind every recommendation.
          </p>
          <ul className="disciplines">
            {disciplines.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <hr className="rule" />
          <h2>Tools of the Trade™</h2>
          <p className="lede">
            Four calculators that show their assumptions. Change any figure and the result follows.
          </p>
          <div className="grid two" style={{ marginTop: 28 }}>
            {tools.map((t) => (
              <Link key={t.slug} href={`/tools/${t.slug}/`} className="card">
                <h3>{t.title}</h3>
                <p>{t.question}</p>
                <span className="more">Open the tool</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
