import Link from "next/link";
import { compliance, domains, legalPages, primaryNav, secondaryNav, site } from "@/lib/site";
import { BrokerageLogo } from "./BrokerageLogo";

export function Footer() {
  const year = String(new Date().getFullYear());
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
        {/* Brown Harris Stevens affiliations */}
        <div className="footer-band">
          <h2>{compliance.affiliationsLabel}</h2>
          <ul className="footer-affiliates">
            {compliance.affiliations.map((a) => (
              <li key={a.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.src} alt={a.alt} width={a.w * 1.6} height={a.h * 1.6} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
        {/* MLS credit, licence line and the MLS notice */}
        <div className="footer-band">
          <h2>{compliance.mlsLabel}</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="footer-mls" src={compliance.mlsLogo.src} alt={compliance.mlsLogo.alt} width={compliance.mlsLogo.w} height={compliance.mlsLogo.h} loading="lazy" />
          <p className="footer-notice">
            {compliance.licence} {compliance.mlsNotice.replace("{year}", year)}
          </p>
        </div>
        <div className="footer-bottom">
          <span>{compliance.copyright.replace("{year}", year)}</span>
          <nav aria-label="Legal">
            <ul>
              {compliance.bottomLinks.map((l) => (
                <li key={l.href}>
                  {l.href.endsWith(".xml") ? <a href={l.href}>{l.label}</a> : <Link href={l.href}>{l.label}</Link>}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
