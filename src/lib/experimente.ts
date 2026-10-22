import { addDays, differenceInCalendarDays } from "date-fns";
import { parseLocalDateKey, toLocalDateKey } from "./cycle";
import type { CompletedCycle } from "./history";
import type { Language } from "./types";

/**
 * Eigene Experimente: Die Nutzerin prueft eine Frage an sich selbst, und die
 * App wertet ehrlich aus – auch dann, wenn nichts herauskommt.
 *
 * Zwei Arten:
 *
 * - **Zyklus-Frage** ("Schlafe ich vor der Periode schlechter?"): Eine Bewertung
 *   1–5 pro Tag, verglichen zwischen EINEM vorab festgelegten Zeitfenster und
 *   dem Rest des Zyklus. Nur ein Fenster, damit nicht so lange gesucht wird, bis
 *   irgendwo etwas auftaucht (siehe "Dein Muster", lib/muster.ts).
 *
 * - **Gewohnheits-Frage** ("Mehr Energie an Tagen mit Spaziergang?"): Die App
 *   legt per Zufall fest, an welchen Tagen mit und an welchen ohne. Je zwei
 *   aufeinanderfolgende Tage bilden einen Block mit einmal "mit" und einmal
 *   "ohne". Das ist ein echtes Selbst-Experiment (N-of-1): Wochentage, Wetter
 *   und Launen verteilen sich zufaellig auf beide Seiten.
 *
 * Ausgewertet wird erst, wenn die geplante Dauer erreicht ist. Wer jeden Tag
 * nachschaut und aufhoert, sobald es "passt", findet sonst Zufall.
 *
 * Ein Ergebnis braucht zweierlei: einen Abstand von mindestens einem halben
 * Punkt auf der Skala 1–5 und einen Zufallsvergleich mit p < 0,05. Die App
 * nennt Zahlen, keine Deutung, und keinen Rat.
 *
 * Simulation (30.09.2026, experimente.test.ts): Fehlalarm ohne echten Effekt
 * 3 % (Gewohnheit, 200 Nutzerinnen) bzw. 4 % (Zyklus, 150). Ein Effekt von
 * einem Punkt wird bei Gewohnheiten in 79 % erkannt, ein Tief von 1,2 Punkten
 * vor der Periode in 97,5 %. Kein Ergebnis heisst also nicht "kein Effekt",
 * sondern "in diesen Wochen nicht erkennbar" – so steht es auch in der App.
 */

export type ExperimentArt = "zyklus" | "gewohnheit";
export type ZyklusFenster = "vor5" | "periode3";
/** "letzte_nacht": Der Wert vom Morgen gehoert zum Vortag (z. B. Schlaf). */
export type Bezug = "heute" | "letzte_nacht";

export interface Experiment {
  id: string;
  art: ExperimentArt;
  vorlage?: string;
  frage: string;
  messgroesse: string;
  bezug: Bezug;
  fenster?: ZyklusFenster;
  gewohnheit?: string;
  start: string;
  /** Zyklus-Fragen: abgeschlossene Zyklen; Gewohnheit: Tage. */
  dauer: number;
  beendet?: string;
  /** Teil des Monats-Experiments (`monatsExperiment.ts`): dessen Id. */
  monat?: string;
  /** Ergebnis wurde anonym eingeschickt – nur damit der Knopf nicht ein zweites Mal erscheint. */
  beigetragen?: boolean;
}

export interface ExperimentEintrag {
  experimentId: string;
  /** Tag der Eingabe. */
  date: string;
  wert: number;
  /** Nur Gewohnheit: tatsaechlich gemacht? Fehlt es, gilt der Plan. */
  mit?: boolean;
}

export const MIN_ABSTAND = 0.5;
export const SCHWELLE = 0.05;
const PERMUTATIONEN = 1999;
export const MIN_TAGE_JE_SEITE = 8;

// ---------- Vorlagen ----------

type Text = Record<Language, string>;
export interface Vorlage {
  id: string;
  art: ExperimentArt;
  frage: Text;
  messgroesse: Text;
  bezug: Bezug;
  fenster?: ZyklusFenster;
  gewohnheit?: Text;
  dauer: number;
}

/**
 * Bewusst keine Supplemente und keine Beschwerden, die eine Behandlung
 * nahelegen: Rhythmus schlaegt keine Mittel vor (Health-Claims-Regeln). Die
 * Vorlagen sind Beobachtungen und Alltagsgewohnheiten.
 */
export const VORLAGEN: Vorlage[] = [
  {
    id: "schlaf_vor",
    art: "zyklus",
    frage: { de: "Schlafe ich vor der Periode schlechter?", en: "Do I sleep worse before my period?", es: "¿Duermo peor antes de la regla?" },
    messgroesse: { de: "Schlaf", en: "Sleep", es: "Sueño" },
    bezug: "letzte_nacht",
    fenster: "vor5",
    dauer: 3,
  },
  {
    id: "stimmung_vor",
    art: "zyklus",
    frage: { de: "Ist meine Stimmung vor der Periode anders?", en: "Is my mood different before my period?", es: "¿Cambia mi ánimo antes de la regla?" },
    messgroesse: { de: "Stimmung", en: "Mood", es: "Ánimo" },
    bezug: "heute",
    fenster: "vor5",
    dauer: 3,
  },
  {
    id: "training_periode",
    art: "zyklus",
    frage: {
      de: "Fällt mir Training in den ersten Periodentagen schwerer?",
      en: "Does training feel harder on the first days of my period?",
      es: "¿Me cuesta más entrenar los primeros días de la regla?",
    },
    messgroesse: { de: "Wie leicht fiel das Training", en: "How easy training felt", es: "Qué tan fácil fue entrenar" },
    bezug: "heute",
    fenster: "periode3",
    dauer: 3,
  },
  {
    id: "spaziergang_energie",
    art: "gewohnheit",
    frage: {
      de: "Habe ich mehr Energie an Tagen mit einem Spaziergang am Morgen?",
      en: "Do I have more energy on days with a morning walk?",
      es: "¿Tengo más energía los días con un paseo por la mañana?",
    },
    messgroesse: { de: "Energie", en: "Energy", es: "Energía" },
    bezug: "heute",
    gewohnheit: { de: "15 Minuten Spaziergang am Morgen", en: "15-minute morning walk", es: "Paseo de 15 minutos por la mañana" },
    dauer: 28,
  },
  {
    id: "koffein_schlaf",
    art: "gewohnheit",
    frage: {
      de: "Schlafe ich besser ohne Koffein nach 14 Uhr?",
      en: "Do I sleep better without caffeine after 2 pm?",
      es: "¿Duermo mejor sin cafeína después de las 14 h?",
    },
    messgroesse: { de: "Schlaf", en: "Sleep", es: "Sueño" },
    bezug: "letzte_nacht",
    gewohnheit: { de: "Kein Koffein nach 14 Uhr", en: "No caffeine after 2 pm", es: "Sin cafeína después de las 14 h" },
    dauer: 28,
  },
  {
    id: "bildschirm_schlaf",
    art: "gewohnheit",
    frage: {
      de: "Schlafe ich besser ohne Bildschirm in der Stunde vor dem Schlafen?",
      en: "Do I sleep better without screens in the hour before bed?",
      es: "¿Duermo mejor sin pantallas la hora antes de dormir?",
    },
    messgroesse: { de: "Schlaf", en: "Sleep", es: "Sueño" },
    bezug: "letzte_nacht",
    gewohnheit: { de: "Kein Bildschirm in der letzten Stunde vor dem Schlafen", en: "No screens in the last hour before bed", es: "Sin pantallas la última hora antes de dormir" },
    dauer: 28,
  },
];

// ---------- Zufall ----------

function saatAus(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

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

// ---------- Zufallsplan fuer Gewohnheiten ----------

/** Tag 0, 1, 2 … seit Beginn. */
export function tagImExperiment(e: Experiment, datum: string): number {
  return differenceInCalendarDays(parseLocalDateKey(datum), parseLocalDateKey(e.start));
}

/** Plan fuer einen Tag: Je zwei Tage einmal mit, einmal ohne, Reihenfolge per Zufall. */
export function planMit(e: Experiment, datum: string): boolean {
  const tag = tagImExperiment(e, datum);
  const block = Math.floor(tag / 2);
  const erstesMit = zufall(saatAus(`${e.id}:${block}`))() < 0.5;
  return tag % 2 === 0 ? erstesMit : !erstesMit;
}

/** Datum, auf das sich ein Wert bezieht (Schlaf vom Morgen = Vortag). */
export function bezugsTag(e: Pick<Experiment, "bezug">, date: string): string {
  return e.bezug === "letzte_nacht" ? toLocalDateKey(addDays(parseLocalDateKey(date), -1)) : date;
}

// ---------- Auswertung ----------

export type Ergebnis =
  | { stand: "laeuft"; erreicht: number; dauer: number }
  | { stand: "zu_wenig"; grund: string }
  | {
      stand: "fertig";
      unterschied: boolean;
      mittelA: number;
      mittelB: number;
      /** A − B: Fenster minus sonst bzw. mit minus ohne. */
      abstand: number;
      p: number;
      tageA: number;
      tageB: number;
      zyklen?: number;
    };

function mittel(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function imFenster(f: ZyklusFenster, nach: number, laenge: number): boolean {
  return f === "vor5" ? laenge - nach + 1 <= 5 : nach <= 3;
}

/** Abgeschlossene Zyklen, die nach dem Start des Experiments begonnen haben. */
function zyklenSeit(e: Experiment, zyklen: CompletedCycle[]): CompletedCycle[] {
  return zyklen.filter((c) => c.startDate >= e.start);
}

/** Guenstige Pruefung ohne Zufallsvergleich: Laeuft das Experiment noch? */
export function laeuftNoch(e: Experiment, zyklen: CompletedCycle[], heute = new Date()): boolean {
  if (e.beendet) return false;
  if (e.art === "zyklus") return zyklenSeit(e, zyklen).length < e.dauer;
  return tagImExperiment(e, toLocalDateKey(heute)) < e.dauer;
}

export function auswerten(e: Experiment, eintraege: ExperimentEintrag[], zyklen: CompletedCycle[], heute = new Date()): Ergebnis {
  const eigene = eintraege.filter((x) => x.experimentId === e.id);

  if (e.art === "zyklus") {
    const relevant = zyklenSeit(e, zyklen);
    if (relevant.length < e.dauer) return { stand: "laeuft", erreicht: relevant.length, dauer: e.dauer };
    const f = e.fenster ?? "vor5";
    const obs: { z: number; drin: boolean; wert: number; nach: number; laenge: number }[] = [];
    for (const x of eigene) {
      const d = bezugsTag(e, x.date);
      const zi = relevant.findIndex((c) => d >= c.startDate && d < c.nextStartDate);
      if (zi < 0) continue;
      const c = relevant[zi];
      const nach = differenceInCalendarDays(parseLocalDateKey(d), parseLocalDateKey(c.startDate)) + 1;
      obs.push({ z: zi, drin: imFenster(f, nach, c.length), wert: x.wert, nach, laenge: c.length });
    }
    const abstandVon = (o: typeof obs, drin: (i: number) => boolean) => {
      const jeZyklus: number[] = [];
      for (let z = 0; z < relevant.length; z++) {
        const a = o.filter((x, i) => x.z === z && drin(i)).map((x) => x.wert);
        const b = o.filter((x, i) => x.z === z && !drin(i)).map((x) => x.wert);
        if (a.length && b.length >= 2) jeZyklus.push(mittel(a) - mittel(b));
      }
      return jeZyklus;
    };
    const echt = abstandVon(obs, (i) => obs[i].drin);
    if (echt.length < e.dauer)
      return { stand: "zu_wenig", grund: "In mindestens einem Zyklus fehlen Einträge im Zeitfenster oder außerhalb." };
    const beobachtet = mittel(echt);
    const rnd = zufall(saatAus(eigene.map((x) => `${x.date}:${x.wert}`).join("|")));
    let soStark = 0;
    for (let p = 0; p < PERMUTATIONEN; p++) {
      const versatz = relevant.map((c) => Math.floor(rnd() * c.length));
      const perm = abstandVon(obs, (i) => {
        const o = obs[i];
        const n = ((o.nach - 1 + versatz[o.z]) % o.laenge) + 1;
        return imFenster(f, n, o.laenge);
      });
      if (perm.length && Math.abs(mittel(perm)) >= Math.abs(beobachtet)) soStark++;
    }
    const p = (soStark + 1) / (PERMUTATIONEN + 1);
    const a = obs.filter((o) => o.drin).map((o) => o.wert);
    const b = obs.filter((o) => !o.drin).map((o) => o.wert);
    return {
      stand: "fertig",
      unterschied: p < SCHWELLE && Math.abs(beobachtet) >= MIN_ABSTAND,
      mittelA: mittel(a),
      mittelB: mittel(b),
      abstand: beobachtet,
      p,
      tageA: a.length,
      tageB: b.length,
      zyklen: echt.length,
    };
  }

  // Gewohnheit
  const erreicht = Math.min(e.dauer, Math.max(0, tagImExperiment(e, toLocalDateKey(heute))));
  if (erreicht < e.dauer) return { stand: "laeuft", erreicht, dauer: e.dauer };
  const obs = eigene
    .map((x) => {
      const d = bezugsTag(e, x.date);
      const tag = tagImExperiment(e, d);
      return { tag, block: Math.floor(tag / 2), mit: x.mit ?? planMit(e, d), wert: x.wert };
    })
    .filter((o) => o.tag >= 0 && o.tag < e.dauer);
  const a = obs.filter((o) => o.mit).map((o) => o.wert);
  const b = obs.filter((o) => !o.mit).map((o) => o.wert);
  if (a.length < MIN_TAGE_JE_SEITE || b.length < MIN_TAGE_JE_SEITE)
    return { stand: "zu_wenig", grund: `Es braucht mindestens ${MIN_TAGE_JE_SEITE} bewertete Tage mit und ${MIN_TAGE_JE_SEITE} ohne.` };
  const beobachtet = mittel(a) - mittel(b);
  // Zufallsvergleich innerhalb der Zweierbloecke – genau so wurde verteilt.
  const rnd = zufall(saatAus(eigene.map((x) => `${x.date}:${x.wert}:${x.mit}`).join("|")));
  let soStark = 0;
  for (let p = 0; p < PERMUTATIONEN; p++) {
    const tausch = new Map<number, boolean>();
    const pa: number[] = [];
    const pb: number[] = [];
    for (const o of obs) {
      if (!tausch.has(o.block)) tausch.set(o.block, rnd() < 0.5);
      (tausch.get(o.block) ? !o.mit : o.mit) ? pa.push(o.wert) : pb.push(o.wert);
    }
    if (pa.length && pb.length && Math.abs(mittel(pa) - mittel(pb)) >= Math.abs(beobachtet)) soStark++;
  }
  const p = (soStark + 1) / (PERMUTATIONEN + 1);
  return {
    stand: "fertig",
    unterschied: p < SCHWELLE && Math.abs(beobachtet) >= MIN_ABSTAND,
    mittelA: mittel(a),
    mittelB: mittel(b),
    abstand: beobachtet,
    p,
    tageA: a.length,
    tageB: b.length,
  };
}
