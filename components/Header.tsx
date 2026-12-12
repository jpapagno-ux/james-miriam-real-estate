import Link from "next/link";
import { letsTalk, primaryNav, site } from "@/lib/site";

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="lockup" aria-label={`${site.team}, ${site.brokerage}: home`}>
          <span>{site.team}</span>
          <span>{site.brokerage}</span>
        </Link>

        <nav aria-label="Primary">
          <ul className="nav">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <Link href={letsTalk.href} className="button">
            {letsTalk.label}
          </Link>
          <details className="menu">
            <summary>Menu</summary>
            <ul>
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/tools/">Tools of the Trade™</Link>
              </li>
            </ul>
          </details>
        </div>
      </div>
    </header>
  );
}
