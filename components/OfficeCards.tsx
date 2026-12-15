import { site } from "@/lib/site";

// Brown Harris Stevens office cards (DA-01 §4), from the shared office records in lib/site.ts.
// Real text, not an image. A telephone link appears only where a number was supplied.
const directions = (lines: readonly string[]) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.brokerage}, ${lines.join(", ")}`)}`;

export function OfficeCards({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className="office-cards">
      {site.offices.map((o) => (
        <li key={o.key} className="office-card">
          <p className="eyebrow">{site.brokerage} office</p>
          <H className="office-name">{o.name}</H>
          <address>
            {o.lines.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </address>
          <ul className="office-links">
            {o.phoneHref ? (
              <li>
                <a href={o.phoneHref}>
                  <span className="visually-hidden">Call the {o.name} office: </span>
                  {o.phone}
                </a>
              </li>
            ) : null}
            <li>
              <a href={directions(o.lines)} rel="noopener noreferrer" target="_blank">
                Directions<span className="visually-hidden"> to the {o.name} office (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={o.website} rel="noopener noreferrer" target="_blank">
                {new URL(o.website).hostname.replace(/^www\./, "")}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </li>
      ))}
    </ul>
  );
}
