import { computeOwnership, type OwnershipInput, type OwnershipResult } from "./ownership";

// Costs that exist because the home is on an island, on top of ordinary ownership.
export type IslandInput = OwnershipInput & {
  boatOrFerryAnnual: number;
  dockageAnnual: number;
  clubDuesAnnual: number;
  freightAndBargeAnnual: number;
  caretakerAnnual: number;
  utilitiesAnnual: number;
  cartAndStorageAnnual: number;
};

export type IslandResult = {
  base: OwnershipResult;
  islandAnnual: number;
  islandMonthly: number;
  totalMonthly: number;
  totalAnnual: number;
  islandSharePct: number | null;
};

export function computeIsland(i: IslandInput): IslandResult {
  const base = computeOwnership(i);
  const islandAnnual =
    i.boatOrFerryAnnual +
    i.dockageAnnual +
    i.clubDuesAnnual +
    i.freightAndBargeAnnual +
    i.caretakerAnnual +
    i.utilitiesAnnual +
    i.cartAndStorageAnnual;
  const totalAnnual = base.totalAnnual + islandAnnual;
  return {
    base,
    islandAnnual,
    islandMonthly: islandAnnual / 12,
    totalMonthly: totalAnnual / 12,
    totalAnnual,
    islandSharePct: totalAnnual === 0 ? null : (islandAnnual / totalAnnual) * 100,
  };
}
