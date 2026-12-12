import Link from "next/link";
import "../app/property.css";
import type { Attribution, Listing } from "@/lib/idx/shared/types";
import { areas } from "@/lib/areas";
import { site } from "@/lib/site";
import { AreaTag, areaStyle } from "./AreaTag";
import { Slot } from "./Slot";

// The shared presentation layer for every area. It receives one listing and that
// listing's own attribution; it never fetches and never knows about another area's source.

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("en-US");
const when = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }).format(new Date(iso));

const tones = { "south-florida": "navy", "florida-keys": "sand", "barrier-islands": "espresso" } as const;
const tone = (feed: Listing["feed"]) => tones[feed];
const bath = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function stats(l: Listing): { label: string; value: string }[] {
  const out: { label: string; value: string }[] = [];
  if (l.bedrooms != null) out.push({ label: "Bedrooms", value: String(l.bedrooms) });
  if (l.bathrooms != null) out.push({ label: "Bathrooms", value: bath(l.bathrooms) });
  if (l.livingAreaSqFt != null) out.push({ label: "Living area", value: `${num.format(l.livingAreaSqFt)} sq ft` });
  if (l.lotSizeSqFt != null) out.push({ label: "Lot", value: `${num.format(l.lotSizeSqFt)} sq ft` });
  if (l.yearBuilt != null) out.push({ label: "Built", value: String(l.yearBuilt) });
  return out;
}

export function SampleBanner() {
  return (
    <p className="sample-banner" role="note">
      <strong>Sample listing.</strong> This is an invented example for reviewing the page design. It is not a real
      property, address or price.
    </p>
  );
}

export function ExampleBanner() {
  return (
    <p className="sample-banner" role="note">
      <strong>Example for private review.</strong> A real property listed by another brokerage, shown to test the
      layout. Facts are unverified, and the image is AI-generated and is not this property. Not an advertisement.
    </p>
  );
}

function CardMedia({ listing }: { listing: Listing }) {
  const image = listing.images[0];
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="pcard-img" src={image.url} alt={image.alt} width={1600} height={893} loading="lazy" decoding="async" />
  ) : (
    <Slot tone={tone(listing.feed)} brief={listing.photoBriefs?.[0] ?? "Listing photograph from the feed"} quiet />
  );
}

export function PropertyCard({ listing, href }: { listing: Listing; href: string }) {
  return (
    <Link href={href} className="pcard" style={areaStyle(listing.feed)}>
      <div className="pcard-media">
        <CardMedia listing={listing} />
        {listing.isSample ? <span className="pcard-flag">Sample</span> : null}
        {listing.isExample ? <span className="pcard-flag">Example · AI image</span> : null}
      </div>
      <div className="pcard-body">
        <p className="pcard-price">{listing.price != null ? usd.format(listing.price) : "Price on request"}</p>
        <p className="pcard-title">{listing.headline ?? listing.address}</p>
        <AreaTag area={listing.feed} place={listing.locality} />
        <ul className="pcard-stats">
          {stats(listing)
            .slice(0, 3)
            .map((s) => (
              <li key={s.label}>
                <strong>{s.value}</strong> {s.label.toLowerCase()}
              </li>
            ))}
        </ul>
        <span className="pcard-more">View property</span>
      </div>
    </Link>
  );
}

export function PropertyDetail({ listing, attribution }: { listing: Listing; attribution: Attribution }) {
  const briefs = listing.photoBriefs ?? ["Listing photograph from the feed"];
  const t = tone(listing.feed);
  const area = areas[listing.feed];
  const hero = listing.images[0];
  const slots = hero ? briefs.slice(1, 5) : briefs.slice(0, 5);
  const isKeys = listing.feed !== "south-florida"; // island ownership applies to the Keys and the barrier islands
  const costTool = isKeys ? "/tools/island-ownership-cost/" : "/tools/home-ownership-cost/";

  return (
    <article className="property" style={areaStyle(listing.feed)}>
      {listing.isSample ? <SampleBanner /> : null}
      {listing.isExample ? <ExampleBanner /> : null}

      <div className="pgallery" role="group" aria-label="Photographs" tabIndex={0}>
        {hero ? (
          <figure className="pg pg-0 pg-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.url} alt={hero.alt} width={1600} height={893} fetchPriority="high" decoding="async" />
            {listing.imageNote ? <figcaption>{listing.imageNote}</figcaption> : null}
          </figure>
        ) : null}
        {slots.map((b, j) => {
          const i = hero ? j + 1 : j;
          return <Slot key={b} tone={i % 2 === 0 ? t : t === "navy" ? "espresso" : "navy"} brief={b} className={`pg pg-${i}`} />;
        })}
      </div>

      <div className="wrap property-grid">
        <div className="property-main">
          <p className="eyebrow">
            <Link href={area.href}>{area.name} properties</Link>
          </p>
          <AreaTag area={listing.feed} place={listing.locality} />
          <h1>{listing.headline ?? listing.address}</h1>
          <p className="property-address">
            {listing.address}, {listing.locality}, Florida
          </p>
          <p className="property-price">{listing.price != null ? usd.format(listing.price) : "Price on request"}</p>

          <dl className="property-stats">
            {stats(listing).map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="p-about">
            <h2 id="p-about">About this property</h2>
            <p className="lede">{listing.description}</p>
            {listing.highlights?.length ? (
              <ul className="property-highlights">
                {listing.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            ) : null}
          </section>

          <section aria-labelledby="p-specs">
            <h2 id="p-specs">Specifications</h2>
            <table className="property-specs">
              <tbody>
                <tr>
                  <th scope="row">Property type</th>
                  <td>{listing.propertyType}</td>
                </tr>
                {Object.entries(listing.features).map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{String(v)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Status</th>
                  <td>{listing.status}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section aria-labelledby="p-place" className="property-context">
            <div>
              <h2 id="p-place">The place</h2>
              <p>
                What daily life is like in {listing.locality}, from people who know it: access, the water, building and
                ownership.
              </p>
              {listing.approximateLocation ? (
                <p className="property-approx">The map pin for this property is approximate.</p>
              ) : null}
              {listing.communityHref ? (
                <Link href={listing.communityHref} className="arrow-link">
                  {listing.locality} guide
                </Link>
              ) : null}
            </div>
            <div>
              <h2>What it costs to own</h2>
              <p>
                {isKeys
                  ? "An island home carries the ordinary costs plus boats, dockage and getting things there. Run the numbers with your own figures."
                  : "The loan payment is only part of it. Insurance, tax and maintenance matter as much on the water. Run the numbers with your own figures."}
              </p>
              <Link href={costTool} className="arrow-link">
                {isKeys ? "Island ownership cost" : "Home ownership cost"}
              </Link>
            </div>
          </section>

          <section aria-labelledby="p-source" className="property-source">
            <h2 id="p-source">Listing source</h2>
            <dl>
              <div>
                <dt>Source</dt>
                <dd>{listing.isExample ? "Public pages, unverified" : area.kind === "feed" ? `${area.name} feed` : "Entered by hand"}</dd>
              </div>
              <div>
                <dt>Listing ID</dt>
                <dd>{listing.listingId}</dd>
              </div>
              <div>
                <dt>Listed by</dt>
                <dd>{listing.listingOffice}</dd>
              </div>
              {listing.isExample ? (
                <div>
                  <dt>Where the facts came from</dt>
                  <dd>{listing.factsAsOf}</dd>
                </div>
              ) : (
                <div>
                  <dt>Updated by the source</dt>
                  <dd>{when(listing.sourceUpdatedAt)}</dd>
                </div>
              )}
              <div>
                <dt>Last checked by this site</dt>
                <dd>{when(listing.fetchedAt)}</dd>
              </div>
            </dl>
            {listing.sourceUrl ? (
              <p>
                <a href={listing.sourceUrl} className="arrow-link" rel="noopener noreferrer nofollow" target="_blank">
                  View the source listing (opens in a new tab)
                </a>
              </p>
            ) : null}
            <p className="property-disclaimer">{attribution.disclaimer}</p>
          </section>
        </div>

        <aside className="property-panel" aria-label="Contact James and Miriam about this property">
          <p className="eyebrow">James &amp; Miriam Papagno · {site.brokerage}</p>
          <p className="panel-title">See it in person.</p>
          <Link href="/contact/" className="button">
            Request a private showing
          </Link>
          <a href={site.contact.phoneHref} className="button ghost">
            Call {site.contact.phone}
          </a>
          <div className="panel-ask">
            <p className="panel-ask-title">Ask about this property</p>
            <p>
              Perspective™, our AI advisor, will answer questions about this property here and hand the conversation to
              us when you want a person. It is not connected in this preview.
            </p>
          </div>
          <p className="panel-lang" lang="es">
            {site.language}
          </p>
        </aside>
      </div>

      <div className="property-bar" role="region" aria-label="Contact">
        <Link href="/contact/" className="button">
          Request a showing
        </Link>
        <a href={site.contact.phoneHref} className="button ghost">
          Call
        </a>
      </div>
    </article>
  );
}
