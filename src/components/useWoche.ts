import { addDays } from "date-fns";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, toLocalDateKey } from "../lib/cycle";
import { getCyclePhase, getPhaseRecipes } from "../lib/content";
import type { Recipe } from "../lib/types";

export interface Wochentag {
  datum: Date;
  datumKey: string;
  phaseId: string;
  rawRecipes: Recipe[];
}

/**
 * Die sieben kommenden Tage mit Phase und Rezepten.
 *
 * Steht hier und nicht in der Seite, weil der Einkauf-Tab dieselben Daten
 * braucht: Die Wocheneinkaufsliste muss aus genau den Gerichten entstehen, die
 * im Wochen-Tab stehen. Zweimal gerechnet hiesse zweimal die Chance, dass die
 * beiden auseinanderlaufen.
 */
export function useWoche(): Wochentag[] {
  const { profile, periodLogs } = useAppState();
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const heute = new Date();

  return Array.from({ length: 7 }, (_, i) => {
    const datum = addDays(heute, i);
    const { phase } = getCycleInfo(
      cycleParams.lastPeriodStart,
      cycleParams.cycleLength,
      datum,
      cycleParams.menstruationLength,
      periodLogs,
    );
    const rawPhase = getCyclePhase(phase);
    return {
      datum,
      datumKey: toLocalDateKey(datum),
      phaseId: rawPhase.id,
      rawRecipes: getPhaseRecipes(rawPhase, datum),
    };
  });
}
