import { RHYTHM_CATALOG } from "./rhythmCatalog";
import type { RhythmDefinition } from "./types";
import { hasGenerator } from "./waveform";
import { hasTwelveLeadPattern } from "./twelveLeadRegistry";

/**
 * Single-lead implemented rhythms for live quiz rendering and 12-lead base
 * rhythm selection. 12-lead pattern rows are intentionally excluded here even
 * though the live monitor can display diagnostic single-lead adapters for
 * them.
 *
 * Kept separate from the catalog so browser builds use ESM without a catalog/generator cycle.
 */
export function listSingleLeadRhythms(): RhythmDefinition[] {
  return RHYTHM_CATALOG.filter(
    (row) =>
      row.implemented && hasGenerator(row.id) && !hasTwelveLeadPattern(row.id),
  );
}

/**
 * Rhythms eligible for the live ECG monitor selector. Includes the 12-lead
 * pattern adapters so implemented patterns such as RBBB, STEMI territories,
 * Brugada, and hypothermia are reachable in the simulator.
 */
export function listLiveMonitorRhythms(): RhythmDefinition[] {
  return RHYTHM_CATALOG.filter(
    (row) => row.implemented && hasGenerator(row.id),
  );
}

/**
 * 12-lead implemented patterns — those registered in `TWELVE_LEAD_REGISTRY`.
 * Used by the `TwelveLeadScreen` pattern selector.
 */
export function list12LeadRhythms(): RhythmDefinition[] {
  return RHYTHM_CATALOG.filter(
    (row) => row.implemented && hasTwelveLeadPattern(row.id),
  );
}
