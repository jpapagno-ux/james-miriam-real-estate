import Link from "next/link";
import { areas } from "@/lib/areas";
import type { AreaId, Listing } from "@/lib/idx/shared/types";
import { listingParam } from "@/lib/idx/shared/types";
import { AreaTag, areaStyle } from "./AreaTag";
import { ExampleBanner, PropertyCard, SampleBanner } from "./Property";
import { PropertyMap, type MapPin } from "./PropertyMap";

// The properties page for one area: its own map, then the same properties as a list.
// The route passes in that area's listings. This component imports no listing source.

export function AreaProperties({
  area: id,
  intro,
  notice,
  listings,
  disclaimers,
  placesHref,
}: {
  area: AreaId;
  intro: string;
  notice: string;
  listings: Listing[];
  disclaimers: string[];
  placesHref: string;
}) {
  const area = areas[id];
  const href = (l: Listing) => `${area.href}${listingParam(l)}/`;
  const pins: MapPin[] = listings
    .filter((l) => l.lat != null && l.lng != null)
    .map((l) => ({
      id: l.listingId,
      href: href(l),
      title: l.headline ?? l.address ?? "Property",
      place: l.locality ?? area.name,
      price: l.price,
      lat: l.lat as number,
      lng: l.lng as number,
      approximate: l.approximateLocation,
    }));

  return (
    <section className="section" style={areaStyle(id)}>
      <div className="wrap">
        <p className="eyebrow">Properties</p>
        <AreaTag area={id} />
        <h1>{area.name} Properties</h1>
        <p className="lede">{intro}</p>
        {listings.length === 0 ? (
          // Nothing to show until a listing source is connected and approved (launch clearance).
          <p className="notice">
            Listings for {area.name} are not shown here yet. Call or email us and we will send you what is currently available.
          </p>
        ) : (
          <>
            <p className="notice">{notice}</p>

            {pins.length ? <PropertyMap area={area} pins={pins} /> : null}

            <h2 className="pcard-heading">
              {listings.length} {listings.length === 1 ? "property" : "properties"}
            </h2>
            <div className="pcard-grid">
              {listings.map((l) => (
                <PropertyCard key={l.listingId} listing={l} href={href(l)} />
              ))}
            </div>
          </>
        )}
        {listings.some((l) => l.isExample) ? <ExampleBanner /> : null}
        {listings.some((l) => l.isSample) ? <SampleBanner /> : null}
        {disclaimers.map((d) => (
          <p className="property-disclaimer" key={d}>
            {d}
          </p>
        ))}
        <div className="actions">
          <Link href={placesHref} className="button ghost">
            {area.name} places
          </Link>
          <Link href="/contact/" className="button">
            Let’s Talk
          </Link>
        </div>
      </div>
    </section>
  );
}
