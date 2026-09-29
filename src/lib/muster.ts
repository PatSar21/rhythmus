import { differenceInCalendarDays } from "date-fns";
import { parseLocalDateKey } from "./cycle";
import type { CompletedCycle } from "./history";
import { istBlutung } from "./symptoms";
import type { EnergyCheckIn, SymptomId, SymptomLog } from "./types";

/**
 * "Dein Muster": Kehrt in den eigenen Einträgen an denselben Stellen im Zyklus
 * etwas wieder?
 *
 * Vorgänger war `findInsights` – die Phase mit der niedrigsten Energie, ab fünf
 * Tagen, ab einer Drittelstufe Abstand. In einer Simulation (27.09.2026, je 300
 * erfundene Nutzerinnen) meldete genau dieses Vorgehen bei 84–91 % ein Muster,
 * obwohl es keines gab: Zufall, Wochentage und Lücken reichen dafür. Diese Datei
 * setzt vier Sicherungen dagegen, jede in der Simulation geprüft:
 *
 * 1. **Wenige, vorab festgelegte Stellen.** Nur die Tage vor der Periode und
 *    die ersten Periodentage. Wer 48 Stellen absucht, findet immer eine.
 * 2. **Wochentag herausgerechnet.** Jeder Eintrag zählt als Abstand zum eigenen
 *    Schnitt DESSELBEN Wochentags. Bei 28 Tagen = 4 × 7 fällt ein Zyklustag
 *    sonst immer auf denselben Wochentag, und das Montagstief wird zum
 *    "Zyklusmuster" (siehe die verworfene Trainingsauswertung, 402db86).
 * 3. **Zufallsvergleich.** Die Einträge jedes Zyklus werden zufällig im Kreis
 *    verschoben. Das erhält Lücken, Wochentage und Serien schlechter Tage, löst
 *    aber den Bezug zum Zyklustag. Gemeldet wird nur, was stärker ist als 98 %
 *    dieser Zufallsfassungen (p < 0,02) – über alle Stellen gemeinsam, damit die
 *    Mehrfachsuche eingepreist ist.
 * 4. **Zweimal in Folge.** Die App prüft nach jedem Zyklus neu, und jede
 *    Prüfung ist eine neue Gelegenheit für einen Zufallstreffer. Gemeldet wird
 *    erst, wenn die Auswertung mit und ohne den jüngsten Zyklus trägt.
 *
 * Ergebnis der Simulation über zwölf Zyklen: Scheinmuster bei 2–4 %, starkes
 * echtes Tief bei 95 % erkannt, mittleres bei 53 %. Die Kehrseite ist gewollt:
 * Die Auswertung schweigt oft und braucht mindestens vier Zyklen.
 *
 * Alles hier ist Beschreibung. Die Oberfläche nennt Zahlen ("11 von 16 Tagen"),
 * keine Deutung und keinen Rat.
 */

export type Fenster = { art: "vor" | "nach"; start: number; breite: number };

/** Die festen Stellen. "vor" zählt ab dem Tag vor der nächsten Periode (1 = letzter Tag des Zyklus). */
export const FENSTER: Fenster[] = [
  { art: "vor", start: 1, breite: 4 },
  { art: "vor", start: 1, breite: 6 },
  { art: "nach", start: 1, breite: 3 },
];

export const MIN_ZYKLEN = 3;
/** Eine Meldung braucht eine Auswertung ohne und eine mit dem jüngsten Zyklus. */
export const ZYKLEN_BIS_MELDUNG = MIN_ZYKLEN + 1;
export const SCHWELLE_P = 0.02;
const PERMUTATIONEN = 499;
/** Mindestabstand: Energie auf der Skala 0–2, Symptome als Anteil 0–1. */
const MIN_EFFEKT = { energie: 0.35, symptom: 0.25 } as const;

export type Reihe = { art: "energie" } | { art: "symptom"; symptom: SymptomId };

export interface Beobachtung {
  zyklus: number;
  wochentag: number;
  /** Tage bis zum nächsten Periodenbeginn, 1…Länge. */
  vor: number;
  /** Zyklustag, 1…Länge. */
  nach: number;
  laenge: number;
  wert: number;
}

export interface MusterBefund {
  reihe: Reihe;
  fenster: Fenster;
  /** "tiefer": Energie niedriger bzw. Symptom seltener; "hoeher": umgekehrt. */
  richtung: "tiefer" | "hoeher";
  zyklen: number;
  /** Energie: Tage "niedrig" (bzw. "gut" bei hoeher); Symptom: Tage mit dem Symptom. */
  imFenster: { treffer: number; tage: number };
  sonst: { treffer: number; tage: number };
  p: number;
}

export type MusterStand =
  | { stand: "zu_wenig"; abgeschlossen: number; fehlen: number }
  | { stand: "nichts"; abgeschlossen: number }
  | { stand: "befund"; abgeschlossen: number; befunde: MusterBefund[] };

// ---------- Zufall, reproduzierbar je Datenstand ----------

/** Gleiche Einträge ergeben immer dasselbe Ergebnis – sonst flackerte die Meldung bei jedem Öffnen. */
function zufall(saat: number): () => number {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function saatAus(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// ---------- Beobachtungen aus den Einträgen ----------

function zuordnen(datum: string, zyklen: CompletedCycle[]): Omit<Beobachtung, "wert"> | null {
  const i = zyklen.findIndex((c) => datum >= c.startDate && datum < c.nextStartDate);
  if (i < 0) return null;
  const c = zyklen[i];
  const tag = parseLocalDateKey(datum);
  const nach = differenceInCalendarDays(tag, parseLocalDateKey(c.startDate)) + 1;
  return { zyklus: i, wochentag: tag.getDay(), nach, vor: c.length - nach + 1, laenge: c.length };
}

const ENERGIE_WERT: Record<EnergyCheckIn["level"], number> = { niedrig: 0, ok: 1, gut: 2 };

export function energieBeobachtungen(checkIns: EnergyCheckIn[], zyklen: CompletedCycle[]): Beobachtung[] {
  const out: Beobachtung[] = [];
  for (const c of checkIns) {
    const z = zuordnen(c.date, zyklen);
    if (z) out.push({ ...z, wert: ENERGIE_WERT[c.level] });
  }
  return out;
}

/**
 * Symptome kennen nur Tage MIT Eintrag: Ein Tag ohne Kreuzchen kann "nichts
 * gehabt" oder "nicht eingetragen" heißen. Gezählt wird deshalb nur unter den
 * Tagen, an denen überhaupt etwas angekreuzt wurde – dieselbe Grundlage wie in
 * der Tabelle "Symptome pro Phase".
 */
export function symptomBeobachtungen(logs: SymptomLog[], zyklen: CompletedCycle[], symptom: SymptomId): Beobachtung[] {
  const out: Beobachtung[] = [];
  for (const l of logs) {
    // Ein Tag nur mit Blutungsstaerke ist kein Symptom-Eintrag: Er laege fast
    // immer in der Periode und wuerde dort lauter Nullen einschmuggeln.
    if (!l.symptoms.some((s) => !istBlutung(s))) continue;
    const z = zuordnen(l.date, zyklen);
    if (z) out.push({ ...z, wert: l.symptoms.includes(symptom) ? 1 : 0 });
  }
  return out;
}

// ---------- Auswertung einer Reihe ----------

/** Abstand zum Schnitt desselben Wochentags; bei zu wenigen Einträgen dort zum Gesamtschnitt. */
function residuen(obs: Beobachtung[]): number[] {
  const gesamt = obs.reduce((a, o) => a + o.wert, 0) / obs.length;
  const summe = Array(7).fill(0);
  const n = Array(7).fill(0);
  for (const o of obs) {
    summe[o.wochentag] += o.wert;
    n[o.wochentag]++;
  }
  return obs.map((o) => o.wert - (n[o.wochentag] >= 4 ? summe[o.wochentag] / n[o.wochentag] : gesamt));
}

interface FensterWert {
  wert: number;
  zyklen: number;
  gleicheRichtung: number;
}

/** Mittleres Residuum im Fenster, jeder Zyklus gleich gewichtet. */
function fensterWert(obs: Beobachtung[], r: number[], pos: number[], f: Fenster): FensterWert | null {
  const jeZyklus = new Map<number, { s: number; n: number }>();
  for (let i = 0; i < obs.length; i++) {
    if (pos[i] < f.start || pos[i] >= f.start + f.breite) continue;
    const e = jeZyklus.get(obs[i].zyklus) ?? { s: 0, n: 0 };
    e.s += r[i];
    e.n++;
    jeZyklus.set(obs[i].zyklus, e);
  }
  if (jeZyklus.size < MIN_ZYKLEN) return null;
  const mittel = [...jeZyklus.values()].map((e) => e.s / e.n);
  const wert = mittel.reduce((a, b) => a + b, 0) / mittel.length;
  return { wert, zyklen: mittel.length, gleicheRichtung: mittel.filter((m) => Math.sign(m) === Math.sign(wert)).length };
}

function staerkstes(obs: Beobachtung[], r: number[], posVor: number[], posNach: number[]) {
  let best: { f: Fenster; w: FensterWert } | null = null;
  for (const f of FENSTER) {
    const w = fensterWert(obs, r, f.art === "vor" ? posVor : posNach, f);
    if (w && (!best || Math.abs(w.wert) > Math.abs(best.w.wert))) best = { f, w };
  }
  return best;
}

/** Eine Auswertung zu einem Datenstand. Liefert den Befund oder null. */
export function pruefeReihe(
  obs: Beobachtung[],
  art: "energie" | "symptom",
  schwelle: number = SCHWELLE_P,
  permutationen: number = PERMUTATIONEN,
): { fenster: Fenster; wert: number; p: number } | null {
  if (new Set(obs.map((o) => o.zyklus)).size < MIN_ZYKLEN) return null;
  // Eine Reihe ohne jede Schwankung (immer "ok", Symptom nie/immer) hat nichts zu zeigen.
  if (obs.every((o) => o.wert === obs[0].wert)) return null;
  const r = residuen(obs);
  const posVor = obs.map((o) => o.vor);
  const posNach = obs.map((o) => o.nach);
  const best = staerkstes(obs, r, posVor, posNach);
  if (!best) return null;
  if (Math.abs(best.w.wert) < MIN_EFFEKT[art]) return null;
  if (best.w.gleicheRichtung < Math.ceil((2 / 3) * best.w.zyklen)) return null;

  const rnd = zufall(saatAus(obs.map((o) => `${o.zyklus}:${o.nach}:${o.wert}`).join("|")));
  let mindestensSoStark = 0;
  for (let p = 0; p < permutationen; p++) {
    const versatz = new Map<number, number>();
    const pv: number[] = [];
    const pn: number[] = [];
    for (const o of obs) {
      if (!versatz.has(o.zyklus)) versatz.set(o.zyklus, Math.floor(rnd() * o.laenge));
      const v = versatz.get(o.zyklus) as number;
      pv.push(((o.vor - 1 + v) % o.laenge) + 1);
      pn.push(((o.nach - 1 + v) % o.laenge) + 1);
    }
    const b = staerkstes(obs, r, pv, pn);
    if (b && Math.abs(b.w.wert) >= Math.abs(best.w.wert)) mindestensSoStark++;
  }
  const pWert = (mindestensSoStark + 1) / (permutationen + 1);
  return pWert < schwelle ? { fenster: best.f, wert: best.w.wert, p: pWert } : null;
}

function imFenster(o: Beobachtung, f: Fenster): boolean {
  const pos = f.art === "vor" ? o.vor : o.nach;
  return pos >= f.start && pos < f.start + f.breite;
}

function zaehle(obs: Beobachtung[], f: Fenster, istTreffer: (o: Beobachtung) => boolean) {
  const drin = obs.filter((o) => imFenster(o, f));
  const draussen = obs.filter((o) => !imFenster(o, f));
  return {
    imFenster: { treffer: drin.filter(istTreffer).length, tage: drin.length },
    sonst: { treffer: draussen.filter(istTreffer).length, tage: draussen.length },
  };
}

// ---------- Gesamtauswertung ----------

export const SYMPTOME_GEPRUEFT: SymptomId[] = ["kopfschmerz", "muedigkeit", "kraempfe", "heisshunger", "gute_laune"];

/**
 * Alle Reihen, je zweimal geprüft: mit allen abgeschlossenen Zyklen und ohne den
 * jüngsten. Die Schwelle für Symptome ist durch ihre Zahl geteilt – fünf
 * Symptome sind fünf Gelegenheiten für einen Zufallstreffer.
 */
export function deinMuster(
  zyklen: CompletedCycle[],
  checkIns: EnergyCheckIn[],
  symptomLogs: SymptomLog[],
): MusterStand {
  const abgeschlossen = zyklen.length;
  if (abgeschlossen < ZYKLEN_BIS_MELDUNG) {
    return { stand: "zu_wenig", abgeschlossen, fehlen: ZYKLEN_BIS_MELDUNG - abgeschlossen };
  }
  const ohneJuengsten = zyklen.slice(0, -1);

  const reihen: { reihe: Reihe; art: "energie" | "symptom"; bau: (z: CompletedCycle[]) => Beobachtung[]; schwelle: number }[] = [
    { reihe: { art: "energie" }, art: "energie", bau: (z) => energieBeobachtungen(checkIns, z), schwelle: SCHWELLE_P },
    ...SYMPTOME_GEPRUEFT.map((symptom) => ({
      reihe: { art: "symptom" as const, symptom },
      art: "symptom" as const,
      bau: (z: CompletedCycle[]) => symptomBeobachtungen(symptomLogs, z, symptom),
      schwelle: SCHWELLE_P / SYMPTOME_GEPRUEFT.length,
    })),
  ];

  const befunde: MusterBefund[] = [];
  for (const { reihe, art, bau, schwelle } of reihen) {
    const jetzt = bau(zyklen);
    const aktuell = pruefeReihe(jetzt, art, schwelle);
    if (!aktuell) continue;
    const vorher = pruefeReihe(bau(ohneJuengsten), art, schwelle);
    if (!vorher || Math.sign(vorher.wert) !== Math.sign(aktuell.wert)) continue;

    const richtung = aktuell.wert < 0 ? "tiefer" : "hoeher";
    // Energie: gezählt werden die Tage auf der Seite, in die das Muster zeigt.
    const istTreffer =
      art === "energie"
        ? (o: Beobachtung) => (richtung === "tiefer" ? o.wert === 0 : o.wert === 2)
        : (o: Beobachtung) => o.wert === 1;
    befunde.push({
      reihe,
      fenster: aktuell.fenster,
      richtung,
      zyklen: new Set(jetzt.map((o) => o.zyklus)).size,
      ...zaehle(jetzt, aktuell.fenster, istTreffer),
      p: aktuell.p,
    });
  }

  return befunde.length > 0 ? { stand: "befund", abgeschlossen, befunde } : { stand: "nichts", abgeschlossen };
}
