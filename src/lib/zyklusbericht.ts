import { differenceInCalendarDays } from "date-fns";
import { buildCycleHistory, type CompletedCycle } from "./history";
import { parseLocalDateKey } from "./cycle";
import { BLUTUNG_IDS, BLUTUNG_WERT, istBlutung } from "./symptoms";
import type { PeriodLog, SymptomId, SymptomLog } from "./types";

/**
 * Zyklusbericht fuer einen Arzttermin (Handoff v4, Screens 9 und 10).
 *
 * Nur Rechnung, keine Darstellung: Was hier steht, sind die eigenen Eintraege,
 * zusammengezaehlt. Keine Deutung, keine Grenzwerte, keine "auffaellig"-Marken –
 * die Einordnung ist Sache der Aerztin. Der Bericht sagt das auch im Fuss.
 */

export type Zeitraum = 3 | 6 | "alle";

export interface BerichtZyklus {
  nr: number;
  beginn: string;
  laenge: number;
  periode: number | null;
  /** Staerkste eingetragene Blutung in diesem Zyklus. */
  staerksteBlutung: SymptomId | null;
  /** Tage mit mindestens einem Symptom (ohne Blutung). */
  symptomTage: number;
}

export interface HeatZeile {
  symptom: SymptomId;
  /** Index 0 = Zyklustag 1 … 29 = Zyklustag 30; Stufe 0 nie, 1 selten, 2 manchmal, 3 haeufig. */
  stufen: number[];
  /** In wie vielen Zyklen das Symptom ueberhaupt vorkam. */
  zyklenMit: number;
  /** Zyklustage mit der hoechsten Stufe, fuer die Kennzahl "haeufigstes Symptom". */
  spitzenTage: number[];
}

export interface Zyklusbericht {
  zyklen: BerichtZyklus[];
  von: string | null;
  bis: string | null;
  schnittLaenge: number | null;
  kuerzester: number | null;
  laengster: number | null;
  schnittPeriode: number | null;
  kuerzestePeriode: number | null;
  laengstePeriode: number | null;
  heatmap: HeatZeile[];
  /** Mittlere Blutungsstaerke an Tag 1–7 (0–3), null ohne Eintraege an diesem Tag. */
  blutung: (number | null)[];
  /** Zyklen mit mindestens einem Blutungseintrag. */
  blutungZyklen: number;
  /** Aktueller Zyklustag, sofern eine laufende oder juengste Periode bekannt ist. */
  aktuellerTag: number | null;
}

const MAX_TAGE = 30;
const MAX_SYMPTOME = 7;

function zyklusTag(datum: string, z: CompletedCycle): number | null {
  const tag = differenceInCalendarDays(parseLocalDateKey(datum), parseLocalDateKey(z.startDate)) + 1;
  return tag >= 1 && tag <= z.length ? tag : null;
}

export function stufe(anteil: number): number {
  if (anteil <= 0) return 0;
  if (anteil < 1 / 3) return 1;
  if (anteil <= 2 / 3) return 2;
  return 3;
}

export function baueZyklusbericht(
  periodLogs: PeriodLog[],
  symptomLogs: SymptomLog[],
  zeitraum: Zeitraum,
  heute: Date = new Date(),
): Zyklusbericht {
  const { cycles } = buildCycleHistory(periodLogs);
  const gewaehlt = zeitraum === "alle" ? cycles : cycles.slice(-zeitraum);

  const zyklen: BerichtZyklus[] = gewaehlt.map((z, i) => {
    let staerkste: SymptomId | null = null;
    let symptomTage = 0;
    for (const log of symptomLogs) {
      if (zyklusTag(log.date, z) === null) continue;
      if (log.symptoms.some((s) => !istBlutung(s))) symptomTage++;
      for (const s of log.symptoms) {
        if (istBlutung(s) && (staerkste === null || (BLUTUNG_WERT[s] ?? 0) > (BLUTUNG_WERT[staerkste] ?? 0))) staerkste = s;
      }
    }
    return { nr: i + 1, beginn: z.startDate, laenge: z.length, periode: z.periodLength, staerksteBlutung: staerkste, symptomTage };
  });

  const laengen = gewaehlt.map((z) => z.length);
  const perioden = gewaehlt.map((z) => z.periodLength).filter((n): n is number => n !== null);
  const schnitt = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

  // Heatmap: Anteil der Zyklen, in denen das Symptom an diesem Zyklustag eingetragen wurde.
  const proSymptom = new Map<SymptomId, { tage: number[]; zyklen: Set<number> }>();
  gewaehlt.forEach((z, zi) => {
    for (const log of symptomLogs) {
      const tag = zyklusTag(log.date, z);
      if (tag === null || tag > MAX_TAGE) continue;
      for (const s of log.symptoms) {
        if (istBlutung(s)) continue;
        const e = proSymptom.get(s) ?? { tage: Array(MAX_TAGE).fill(0), zyklen: new Set<number>() };
        e.tage[tag - 1]++;
        e.zyklen.add(zi);
        proSymptom.set(s, e);
      }
    }
  });
  const n = gewaehlt.length || 1;
  const heatmap: HeatZeile[] = [...proSymptom.entries()]
    .sort((a, b) => b[1].tage.reduce((x, y) => x + y, 0) - a[1].tage.reduce((x, y) => x + y, 0))
    .slice(0, MAX_SYMPTOME)
    .map(([symptom, e]) => {
      const stufen = e.tage.map((k) => stufe(k / n));
      const max = Math.max(...stufen);
      return {
        symptom,
        stufen,
        zyklenMit: e.zyklen.size,
        spitzenTage: max > 0 ? stufen.flatMap((s, i) => (s === max ? [i + 1] : [])) : [],
      };
    });

  // Blutung Tag 1–7: Mittel ueber die Zyklen, die an diesem Tag einen Eintrag haben.
  const summe = Array(7).fill(0);
  const anzahl = Array(7).fill(0);
  const mitBlutung = new Set<number>();
  gewaehlt.forEach((z, zi) => {
    for (const log of symptomLogs) {
      const tag = zyklusTag(log.date, z);
      if (tag === null || tag > 7) continue;
      const b = log.symptoms.find((s) => BLUTUNG_IDS.includes(s));
      if (!b) continue;
      summe[tag - 1] += BLUTUNG_WERT[b] ?? 0;
      anzahl[tag - 1]++;
      mitBlutung.add(zi);
    }
  });

  const juengste = [...periodLogs].sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  const aktuellerTag = juengste ? differenceInCalendarDays(heute, parseLocalDateKey(juengste.startDate)) + 1 : null;

  return {
    zyklen,
    von: gewaehlt[0]?.startDate ?? null,
    bis: gewaehlt.length ? gewaehlt[gewaehlt.length - 1].nextStartDate : null,
    schnittLaenge: schnitt(laengen),
    kuerzester: laengen.length ? Math.min(...laengen) : null,
    laengster: laengen.length ? Math.max(...laengen) : null,
    schnittPeriode: schnitt(perioden),
    kuerzestePeriode: perioden.length ? Math.min(...perioden) : null,
    laengstePeriode: perioden.length ? Math.max(...perioden) : null,
    heatmap,
    blutung: summe.map((s, i) => (anzahl[i] ? Math.round((s / anzahl[i]) * 10) / 10 : null)),
    blutungZyklen: mitBlutung.size,
    aktuellerTag: aktuellerTag !== null && aktuellerTag >= 1 && aktuellerTag <= 60 ? aktuellerTag : null,
  };
}

/** Beschriftung einer mittleren Blutungsstaerke (Handoff v4). */
export function blutungsStufe(wert: number): "Stark" | "Mittel" | "Leicht" | "Schmier" {
  if (wert >= 2.5) return "Stark";
  if (wert >= 1.5) return "Mittel";
  if (wert >= 0.75) return "Leicht";
  return "Schmier";
}
