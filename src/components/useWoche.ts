import { addDays } from "date-fns";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, toLocalDateKey } from "../lib/cycle";
import { getCyclePhase, getMenues } from "../lib/content";
import { ohnePeriode } from "../lib/ohnePeriode";
import type { CyclePhase, Recipe } from "../lib/types";

export interface Wochentag {
  datum: Date;
  datumKey: string;
  /** `null` im Modus ohne Periode. */
  phaseId: string | null;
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
/**
 * Die Phase an einem beliebigen Tag, aus Periodenbeginn, Zykluslaenge und den
 * eingetragenen Perioden. Das Menue eines Tages haengt auch an den Tagen davor
 * (siehe `getMenues`), deshalb braucht es die Phase fuer mehr als nur heute.
 */
export function usePhaseAm(): (datum: Date) => CyclePhase | null {
  const { profile, periodLogs } = useAppState();
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  // Ohne Periode gibt es keine Phase: Rezepte nur nach Jahreszeit.
  if (ohnePeriode(profile)) return () => null;
  return (datum: Date) =>
    getCyclePhase(
      getCycleInfo(cycleParams.lastPeriodStart, cycleParams.cycleLength, datum, cycleParams.menstruationLength, periodLogs)
        .phase,
    );
}

export function useWoche(): Wochentag[] {
  const phaseAm = usePhaseAm();
  const heute = new Date();
  const menues = getMenues(heute, 7, phaseAm);

  return menues.map((rawRecipes, i) => {
    const datum = addDays(heute, i);
    return {
      datum,
      datumKey: toLocalDateKey(datum),
      phaseId: phaseAm(datum)?.id ?? null,
      rawRecipes,
    };
  });
}
