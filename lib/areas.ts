import type { AreaId } from "./idx/shared/types";

// One identity per area: a name, an accent colour and a small emblem. The accent is
// never the only signal. Every use is paired with the written area name.
// Each accent passes WCAG AA for normal text on ivory, paper and sand (tests/areas.test.ts).

export type Area = {
  id: AreaId;
  name: string;
  accentName: string;
  accent: string;
  href: string;
  kind: "feed" | "curated";
  center: [number, number]; // [lng, lat] the map opens on
  zoom: number;
};

export const areas: Record<AreaId, Area> = {
  "south-florida": {
    id: "south-florida",
    name: "South Florida",
    accentName: "Bay",
    accent: "#1f5673",
    href: "/properties/south-florida/",
    kind: "feed",
    center: [-80.296, 25.707],
    zoom: 13,
  },
  "florida-keys": {
    id: "florida-keys",
    name: "Florida Keys",
    accentName: "Reef",
    accent: "#095f58",
    href: "/properties/florida-keys/",
    kind: "feed",
    center: [-80.555, 24.98],
    zoom: 10.5,
  },
  "barrier-islands": {
    id: "barrier-islands",
    name: "Florida Gulf Coast Islands",
    accentName: "Shell",
    accent: "#963f29",
    href: "/properties/barrier-islands/",
    kind: "curated",
    center: [-82.2, 26.595],
    zoom: 10.2,
  },
};
