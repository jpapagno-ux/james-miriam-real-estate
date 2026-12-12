"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { letsTalk, site } from "@/lib/site";
import { communitiesIn, regions } from "@/lib/places";
import { Slot } from "./Slot";

type MenuKey = "properties" | "places" | "island";

const simpleBefore = [
  { label: "Buy", href: "/buy/" },
  { label: "Sell", href: "/sell/" },
];
const simpleAfter = [
  { label: "Our Story", href: "/our-story/" },
  { label: "Perspectives", href: "/perspectives/" },
];

const islandLinks = [
  { label: "The Florida Keys", href: "/places/florida-keys/" },
  { label: "Sanibel", href: "/places/barrier-islands/sanibel/" },
  { label: "Captiva", href: "/places/barrier-islands/captiva/" },
  { label: "North Captiva", href: "/places/barrier-islands/north-captiva/" },
  { label: "Useppa Island", href: "/places/barrier-islands/useppa-island/" },
];

const menuLabels: Record<MenuKey, string> = {
  properties: "Properties",
  places: "Places",
  island: "Island Living",
};

function PropertiesPanel() {
  return (
    <div className="mega-grid mega-two">
      <Link href="/properties/south-florida/" className="mega-feature">
        <Slot tone="navy" brief="South Florida waterfront skyline" quiet />
        <span className="mega-kicker">Independent search</span>
        <span className="mega-title">South Florida</span>
        <span className="mega-sub">Miami · South Miami · Pinecrest · Fort Lauderdale</span>
      </Link>
      <Link href="/properties/florida-keys/" className="mega-feature">
        <Slot tone="sand" brief="Florida Keys shoreline" quiet />
        <span className="mega-kicker">Independent search</span>
        <span className="mega-title">The Florida Keys</span>
        <span className="mega-sub">Key Largo · Islamorada · Marathon · Lower Keys · Key West</span>
      </Link>
      <p className="mega-note">
        Two separate property searches, each with its own listing source. Barrier-island homes are chosen by hand:{" "}
        <Link href="/properties/barrier-islands/">Barrier Islands properties</Link>.{" "}
        <Link href="/properties/">About our property search</Link>
      </p>
    </div>
  );
}

function PlacesPanel() {
  return (
    <div className="mega-grid mega-three">
      {regions.map((r) => (
        <div key={r.slug} className="mega-col">
          <Slot
            tone={r.slug === "south-florida" ? "navy" : r.slug === "florida-keys" ? "sand" : "espresso"}
            brief={`${r.name} photography`}
            quiet
          />
          <Link href={`/places/${r.slug}/`} className="mega-title">
            {r.name}
          </Link>
          <p className="mega-sub">{r.character}</p>
          <ul>
            {communitiesIn(r.slug).map((c) => (
              <li key={c.slug}>
                <Link href={`/places/${c.region}/${c.slug}/`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="mega-note">
        <Link href="/places/">All places</Link>
      </p>
    </div>
  );
}

function IslandPanel() {
  return (
    <div className="mega-grid mega-island">
      <Link href="/islanders-home/" className="mega-feature">
        <Slot tone="espresso" brief="Island shoreline from the water" quiet />
        <span className="mega-kicker">The Islanders Home™</span>
        <span className="mega-title">A different rhythm.</span>
        <span className="mega-sub">Island living first. Properties after.</span>
      </Link>
      <div className="mega-col">
        <p className="mega-kicker">The islands</p>
        <ul>
          {islandLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="mega-col">
        <p className="mega-kicker">Ownership</p>
        <ul>
          <li>
            <Link href="/tools/island-ownership-cost/">Island ownership cost</Link>
          </li>
          <li>
            <Link href="/islanders-home/">Island living guides</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

const panels: Record<MenuKey, () => React.ReactNode> = {
  properties: PropertiesPanel,
  places: PlacesPanel,
  island: IslandPanel,
};

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttons = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>({});
  const sheetClose = useRef<HTMLButtonElement | null>(null);
  const sheetOpen = useRef<HTMLButtonElement | null>(null);

  // Compact, solid bar once the visitor has scrolled. Reading scroll position never blocks scrolling.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 72);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything when the route changes.
  useEffect(() => {
    setOpen(null);
    setSheet(false);
  }, [pathname]);

  // Escape closes the open menu and returns focus to its trigger.
  useEffect(() => {
    if (!open && !sheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (sheet) {
        setSheet(false);
        sheetOpen.current?.focus();
      } else if (open) {
        buttons.current[open]?.focus();
        setOpen(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, sheet]);

  // The mobile sheet holds the page still behind it and takes focus.
  useEffect(() => {
    document.documentElement.classList.toggle("sheet-open", sheet);
    const behind = [document.getElementById("main"), document.querySelector("footer")];
    for (const el of behind) el?.toggleAttribute("inert", sheet);
    if (sheet) sheetClose.current?.focus();
    return () => {
      document.documentElement.classList.remove("sheet-open");
      for (const el of behind) el?.removeAttribute("inert");
    };
  }, [sheet]);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);
  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(null), 180);
  }, [cancelClose]);

  const cls = ["site-header", isHome ? "on-hero" : "", scrolled ? "is-scrolled" : "", open ? "menu-open" : ""].filter(Boolean).join(" ");

  return (
    <header className={cls} onMouseLeave={scheduleClose} onMouseEnter={cancelClose}>
      <div className="wrap header-bar">
        <Link href="/" className="lockup">
          <span>{site.team}</span>
          <span>{site.brokerage}</span>
        </Link>

        <nav aria-label="Primary" className="primary-nav">
          <ul className="nav">
            {simpleBefore.map((item) => (
              <li key={item.href} onMouseEnter={() => setOpen(null)}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            {(Object.keys(menuLabels) as MenuKey[]).map((key) => (
              <li
                key={key}
                onMouseEnter={() => {
                  cancelClose();
                  setOpen(key);
                }}
              >
                <button
                  type="button"
                  ref={(el) => {
                    buttons.current[key] = el;
                  }}
                  aria-expanded={open === key}
                  aria-controls={`mega-${key}`}
                  onClick={() => setOpen(open === key ? null : key)}
                >
                  {menuLabels[key]}
                  <span className="caret" aria-hidden="true" />
                </button>
                {/* The panel follows its button in the page, so Tab moves straight into it,
                    and it stays in the page source so every link is crawlable. */}
                <div id={`mega-${key}`} className="mega" hidden={open !== key} role="region" aria-label={menuLabels[key]}>
                  <div className="wrap">{panels[key]()}</div>
                </div>
              </li>
            ))}
            {simpleAfter.map((item) => (
              <li key={item.href} onMouseEnter={() => setOpen(null)}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <Link href={letsTalk.href} className="button cta">
            {letsTalk.label}
          </Link>
          <button
            type="button"
            className="menu-button"
            ref={sheetOpen}
            aria-expanded={sheet}
            aria-controls="mobile-sheet"
            onClick={() => setSheet(true)}
          >
            Menu
          </button>
        </div>
      </div>

      <div id="mobile-sheet" className="sheet" hidden={!sheet} role="dialog" aria-modal="true" aria-label="Menu">
        <div className="sheet-bar">
          <span className="lockup" aria-hidden="true">
            <span>{site.team}</span>
            <span>{site.brokerage}</span>
          </span>
          <button type="button" className="menu-button" ref={sheetClose} onClick={() => setSheet(false)}>
            Close
          </button>
        </div>
        <nav aria-label="Mobile" className="sheet-nav">
          <ul>
            {simpleBefore.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <details>
                <summary>Properties</summary>
                <ul>
                  <li>
                    <Link href="/properties/south-florida/">South Florida search</Link>
                  </li>
                  <li>
                    <Link href="/properties/florida-keys/">Florida Keys search</Link>
                  </li>
                  <li>
                    <Link href="/properties/barrier-islands/">Barrier Islands properties</Link>
                  </li>
                </ul>
              </details>
            </li>
            <li>
              <details>
                <summary>Places</summary>
                <ul>
                  {regions.map((r) => (
                    <li key={r.slug}>
                      <Link href={`/places/${r.slug}/`}>{r.name}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/places/">All places</Link>
                  </li>
                </ul>
              </details>
            </li>
            <li>
              <details>
                <summary>Island Living</summary>
                <ul>
                  <li>
                    <Link href="/islanders-home/">The Islanders Home™</Link>
                  </li>
                  {islandLinks.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
            {simpleAfter.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/tools/">Tools of the Trade™</Link>
            </li>
          </ul>
        </nav>
        <div className="sheet-foot">
          <Link href={letsTalk.href} className="button">
            {letsTalk.label}
          </Link>
          <p>
            <a href={site.contact.phoneHref}>{site.contact.phone}</a>
            <br />
            {site.language}
          </p>
        </div>
      </div>
    </header>
  );
}
