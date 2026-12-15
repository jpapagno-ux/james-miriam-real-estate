import Link from "next/link";
import { showDemo } from "@/lib/release";
import { domains, legalPages, primaryNav, secondaryNav, site } from "@/lib/site";
import { BrokerageLogo } from "./BrokerageLogo";

export function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="wrap">
        <div className="cols">
          <div>
            <h2>Contact</h2>
            {/* Florida advertising rules place the brokerage name next to the contact details. */}
            <div className="footer-lockup">
              <BrokerageLogo />
              <span className="footer-url">{domains.display}</span>
            </div>
            <ul className="footer-people">
              {site.people.map((p) => (
                <li key={p.key}>
                  <Link href={domains.agentPaths[p.key]} className="footer-name">
                    {p.name}
                  </Link>
                  <a href={p.phoneHref}>{p.phone}</a>
                  <a href={`mailto:${p.email}`}>{p.email}</a>
                  {p.language ? <span lang="es">{p.language}</span> : null}
                  {p.nmls ? <span>NMLS ID {p.nmls}</span> : null}
                </li>
              ))}
            </ul>
            <h3 className="footer-sub">{site.brokerage} offices</h3>
            <ul className="footer-offices">
              {site.offices.map((o) => (
                <li key={o.key}>
                  <address>
                    <span className="footer-office">{o.name}</span>
                    {o.lines.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </address>
                  {o.phoneHref ? <a href={o.phoneHref}>{o.phone}</a> : null}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
              {secondaryNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Legal</h2>
            <ul>
              {Object.entries(legalPages).map(([slug, label]) => (
                <li key={slug}>
                  <Link href={`/legal/${slug}/`}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="legal">
          <p>
            Equal Housing Opportunity. We support the Fair Housing Act and equal opportunity in housing for every
            person.
          </p>
          {/* The brokerage disclosure text has not been supplied. The reminder shows in private
              review only; the public build must not launch without the real text (clearance list). */}
          {showDemo ? (
            <p>
              Brokerage licence lines, the Brown Harris Stevens disclaimer and MLS disclosures will appear here once
              supplied and approved by the brokerage.
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
