// A clearly marked stand-in for photography that has not been supplied or cleared.
// It never imitates a real place: flat tonal bands and a caption stating what belongs here.
// Replaced by a Cloudinary image once an approved, rights-cleared asset exists.

import { showDemo } from "@/lib/release";

type Tone = "navy" | "espresso" | "sand";

export function Slot({
  brief,
  tone = "navy",
  className = "",
  parallax = false,
  quiet = false,
  essential = false,
}: {
  brief: string;
  tone?: Tone;
  className?: string;
  parallax?: boolean;
  quiet?: boolean; // hide the visible caption where a neighbouring element already states it
  essential?: boolean; // a portrait or other picture whose absence would read as broken: omitted from the public build
}) {
  // Public build (launch clearance): no placeholder wording. A decorative panel stays as a plain
  // tonal background; an essential picture is left out until the real one is supplied.
  if (!showDemo && essential) return null;
  const label = showDemo ? { role: "img", "aria-label": `Placeholder. Photography to be supplied: ${brief}` } : { "aria-hidden": true };
  return (
    <div className={`slot slot-${tone} ${className}`} {...label}>
      <div className={`slot-art${parallax ? " parallax" : ""}`} aria-hidden="true">
        <span className="slot-band b1" />
        <span className="slot-band b2" />
        <span className="slot-band b3" />
        <span className="slot-horizon" />
      </div>
      {quiet || !showDemo ? null : (
        <p className="slot-tag" aria-hidden="true">
          <span>Preview placeholder</span>
          {brief}
        </p>
      )}
    </div>
  );
}
