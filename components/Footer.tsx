import Link from "next/link";
import { legalPages, primaryNav, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="wrap">
        <div className="cols">
          <div>
            <h2>Contact</h2>
            {/* Florida advertising rules place the brokerage name next to the contact details. */}
            <p className="brokerage">
              {site.team}
              <br />
              {site.brokerage}
            </p>
            <p>
              <a href={site.contact.phoneHref}>{site.contact.phone}</a>
              <br />
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <br />
              {site.language}
            </p>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/tools/">Tools of the Trade™</Link>
              </li>
              <li>
                <Link href="/case-studies/">Case Studies</Link>
              </li>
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
          <p>
            Brokerage licence lines, the Brown Harris Stevens disclaimer and MLS disclosures will appear here once
            supplied and approved by the brokerage.
          </p>
        </div>
      </div>
    </footer>
  );
}
