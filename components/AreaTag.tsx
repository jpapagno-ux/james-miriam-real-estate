import type { CSSProperties } from "react";
import { areas } from "@/lib/areas";
import type { AreaId } from "@/lib/idx/shared/types";

// The written area name, its accent colour and a small emblem, always together.
// Colour alone never carries the meaning.

export const areaStyle = (area: AreaId) => ({ "--area": areas[area].accent }) as CSSProperties;

function Emblem({ area }: { area: AreaId }) {
  const common = { width: 22, height: 14, viewBox: "0 0 22 14", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, "aria-hidden": true, focusable: false };
  if (area === "south-florida")
    return (
      // Bay: two lines of water
      <svg {...common}>
        <path d="M1 5c2.5-2 4.5-2 7 0s4.500 2 7 0 4-2 6 0" />
        <path d="M1 10c2.5-2 4.500-2 7 0s4.500 2 7 0 4-2 6 0" />
      </svg>
    );
  if (area === "florida-keys")
    return (
      // Reef: a chain of islands
      <svg {...common}>
        <path d="M1 11c6-1 14-5 20-9" strokeDasharray="0.1 4.2" strokeWidth={3} />
      </svg>
    );
  return (
    // Shell: a fan
    <svg {...common}>
      <path d="M11 13 2 5M11 13 6 2M11 13V1M11 13l5-11M11 13l9-8" />
    </svg>
  );
}

export function AreaTag({ area, place }: { area: AreaId; place?: string }) {
  return (
    <p className="area-tag" style={areaStyle(area)}>
      <Emblem area={area} />
      <span>
        {areas[area].name}
        {place ? ` · ${place}` : ""}
      </span>
    </p>
  );
}
