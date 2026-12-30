"use client";

import { showIslanders } from "@/lib/release";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { navigation } from "@/content/navigation";
import { domains, letsTalk, pendingSections, primaryNav, secondaryNav, site } from "@/lib/site";
import { BrokerageLogo } from "./BrokerageLogo";
import { communitiesIn, regions } from "@/lib/places";
import { Slot } from "./Slot";

// The Islanders Home is promoted in the menus only once its page is built.
const islandersReady = showIslanders && !("islanders-home" in pendingSections);

type MenuKey = "properties" | "places";

// Primary navigation, Sitemap V2.0 (Addendum G): Buy, Sell, Next Move, Properties, Places, Our Story.
// Properties and Places open panels; the rest are plain links. Labels come from content/navigation.ts.
const menuKeys: MenuKey[] = ["properties", "places"];
const isMenu = (key: string): key is MenuKey => (menuKeys as string[]).includes(key);

const menuLabels: Record<MenuKey, string> = {
  properties: "Properties",
  places: "Places",
};

function PropertiesPanel() {
  return (
    <div className="mega-grid mega-two">
      <Link href="/properties/south-florida/" className="mega-feature">
        <Slot tone="navy" brief="South Florida waterfront skyline" quiet />
        <span className="mega-kicker">Independent search</span>
        <span className="mega-title">South Florida</span>
        <span className="mega-sub">Miami · South Miami · Pinecrest · Fort Lauderdale and its Isles and Waterways</span>
      </Link>
      <Link href="/properties/florida-keys/" className="mega-feature">
        <Slot tone="sand" brief="Florida Keys shoreline" quiet />
        <span className="mega-kicker">Independent search</span>
        <span className="mega-title">The Florida Keys</span>
        <span className="mega-sub">Key Largo · Islamorada · Marathon · Summerland Key · Lower Keys · Key West</span>
      </Link>
      <p className="mega-note">
        Two separate property searches, each with its own listing source. Homes on Sanibel, Captiva, North Captiva and
        Useppa Island are chosen by hand: <Link href="/properties/barrier-islands/">Gulf Coast Islands properties</Link>.{" "}
        <Link href="/properties/">About our property search</Link>
      </p>
    </div>
  );
}

function PlacesPanel() {
  const feature = navigation.islandersFeature;
  return (
    <div className={`mega-grid mega-places${islandersReady ? "" : " mega-places-plain"}`}>
      {islandersReady ? (
        <Link href={feature.href} className="mega-feature">
          <Slot tone="espresso" brief="Island shoreline from the water" quiet />
          <span className="mega-kicker">{feature.kicker}</span>
          <span className="mega-title">{feature.title}</span>
          <span className="mega-sub">{feature.summary}</span>
        </Link>
      ) : null}
      {regions.map((r) => (
        <div key={r.slug} className="mega-col">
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
        <Link href="/places/">All places</Link> · <Link href="/tools/island-ownership-cost/">Island ownership cost</Link>
      </p>
    </div>
  );
}

const panels: Record<MenuKey, () => React.ReactNode> = {
  properties: PropertiesPanel,
  places: PlacesPanel,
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
        <Link href="/" className="lockup lockup-logo">
          <BrokerageLogo />
          <span className="lockup-text">
            <span>{site.team}</span>
            <span className="lockup-url">{domains.display}</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="primary-nav">
          <ul className="nav">
            {primaryNav.map((item) => {
              const key = item._key;
              if (!isMenu(key))
                return (
                  <li key={key} onMouseEnter={() => setOpen(null)}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                );
              return (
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
              );
            })}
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
          <span className="lockup lockup-logo" aria-hidden="true">
            <span className="bhs-mark" />
            <span className="lockup-text">
              <span>{site.team}</span>
              <span className="lockup-url">{domains.display}</span>
            </span>
          </span>
          <button type="button" className="menu-button" ref={sheetClose} onClick={() => setSheet(false)}>
            Close
          </button>
        </div>
        <nav aria-label="Mobile" className="sheet-nav">
          <ul>
            {primaryNav.map((item) => {
              if (item._key === "properties")
                return (
                  <li key={item._key}>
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
                          <Link href="/properties/barrier-islands/">Gulf Coast Islands properties</Link>
                        </li>
                      </ul>
                    </details>
                  </li>
                );
              if (item._key === "places")
                return (
                  <li key={item._key}>
                    <details>
                      <summary>Places</summary>
                      <ul>
                        {islandersReady ? (
                          <li>
                            <Link href={navigation.islandersFeature.href}>{navigation.islandersFeature.kicker}</Link>
                          </li>
                        ) : null}
                        {regions.map((r) => (
                          <li key={r.slug}>
                            <Link href={`/places/${r.slug}/`}>{r.name}</Link>
                          </li>
                        ))}
                        {communitiesIn("barrier-islands").map((c) => (
                          <li key={c.slug}>
                            <Link href={`/places/${c.region}/${c.slug}/`}>{c.name}</Link>
                          </li>
                        ))}
                        <li>
                          <Link href="/places/">All places</Link>
                        </li>
                      </ul>
                    </details>
                  </li>
                );
              return (
                <li key={item._key}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              );
            })}
            {secondaryNav
              .filter((item) => item.href !== navigation.islandersFeature.href)
              .map((item) => (
                <li key={item.href} className="sheet-secondary">
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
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
