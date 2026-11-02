import type { Language } from "./types";

/**
 * Essenspause: zählt hoch, wie lange die letzte Mahlzeit zurückliegt (seit 1.8.4).
 *
 * Bewusst kein Fasten-Timer: kein Ziel, das man „schaffen“ muss, keine Serie,
 * keine Farbe für „zu früh“. Die 4–5 Stunden stehen als unser Vorschlag zum
 * Ausprobieren da, nicht als Regel, weil Studien keinen klaren Vorteil
 * weniger oder mehr Mahlzeiten finden (Artikel `essenspausen-snacks`).
 * Fasten ist in der Literatur mit Essstörungsverhalten verknüpft, besonders bei
 * Frauen (Ganson 2022). Deshalb ist die Karte aus, bis man sie einschaltet.
 *
 * Gespeichert wird nur auf dem Gerät: ob die Karte an ist und die Zeitpunkte
 * der letzten 14 Tage.
 */

export const ESSENSPAUSE_KEY = "rhythmus:essenspause";
export const ESSENSPAUSE_ARTIKEL = "essenspausen-snacks";

export interface Essenspause {
  an: boolean;
  /** ISO-Zeitpunkte, aufsteigend sortiert. */
  mahlzeiten: string[];
}

const TAGE_AUFHEBEN = 14;
const STUNDE = 60 * 60 * 1000;
/** Zwei Einträge so kurz hintereinander sind ein doppelter Tipp, keine zweite Mahlzeit. */
const DOPPELT_MS = 2 * 60 * 1000;

export const LEER: Essenspause = { an: false, mahlzeiten: [] };

export function ladeEssenspause(): Essenspause {
  try {
    const roh = JSON.parse(localStorage.getItem(ESSENSPAUSE_KEY) ?? "null") as Partial<Essenspause> | null;
    if (!roh) return LEER;
    const mahlzeiten = Array.isArray(roh.mahlzeiten)
      ? roh.mahlzeiten.filter((x) => typeof x === "string" && !Number.isNaN(Date.parse(x))).sort()
      : [];
    return { an: roh.an === true, mahlzeiten };
  } catch {
    return LEER;
  }
}

export function speichereEssenspause(z: Essenspause) {
  try {
    localStorage.setItem(ESSENSPAUSE_KEY, JSON.stringify(z));
  } catch {
    // Speicher voll oder gesperrt – der Stand bleibt für diese Sitzung.
  }
}

function aufraeumen(liste: string[], jetzt: Date): string[] {
  const grenze = jetzt.getTime() - TAGE_AUFHEBEN * 24 * STUNDE;
  return [...liste].filter((x) => Date.parse(x) >= grenze).sort();
}

export function mahlzeitEintragen(z: Essenspause, zeit: Date, jetzt = new Date()): Essenspause {
  const letzte = z.mahlzeiten.at(-1);
  if (letzte && Math.abs(zeit.getTime() - Date.parse(letzte)) < DOPPELT_MS) return z;
  return { ...z, mahlzeiten: aufraeumen([...z.mahlzeiten, zeit.toISOString()], jetzt) };
}

/** Uhrzeit des letzten Eintrags ändern. Liegt sie heute noch in der Zukunft, ist gestern gemeint. */
export function letzteKorrigieren(z: Essenspause, hhmm: string, jetzt = new Date()): Essenspause {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!m || z.mahlzeiten.length === 0) return z;
  const neu = new Date(jetzt);
  neu.setHours(Number(m[1]), Number(m[2]), 0, 0);
  if (neu.getTime() > jetzt.getTime()) neu.setDate(neu.getDate() - 1);
  const rest = z.mahlzeiten.slice(0, -1);
  return { ...z, mahlzeiten: aufraeumen([...rest, neu.toISOString()], jetzt) };
}

export function letzteLoeschen(z: Essenspause): Essenspause {
  return { ...z, mahlzeiten: z.mahlzeiten.slice(0, -1) };
}

export function seitLetzter(z: Essenspause, jetzt = new Date()): number | null {
  const letzte = z.mahlzeiten.at(-1);
  return letzte ? Math.max(0, jetzt.getTime() - Date.parse(letzte)) : null;
}

function tagVon(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function median(werte: number[]): number {
  const s = [...werte].sort((a, b) => a - b);
  const mitte = Math.floor(s.length / 2);
  return s.length % 2 ? s[mitte] : (s[mitte - 1] + s[mitte]) / 2;
}

export interface Auswertung {
  /** Abstände zwischen zwei Mahlzeiten am selben Tag. */
  tagsueber: number[];
  /** Von der letzten Mahlzeit eines Tages bis zur ersten am nächsten. */
  nachts: number[];
  medianTag: number | null;
  medianNacht: number | null;
}

/** Abstände der letzten 7 Tage. Ohne mindestens drei Abstände tagsüber gibt es keinen Mittelwert. */
export function auswerten(z: Essenspause, jetzt = new Date()): Auswertung {
  const grenze = jetzt.getTime() - 7 * 24 * STUNDE;
  const zeiten = z.mahlzeiten.map((x) => new Date(x)).filter((d) => d.getTime() >= grenze);
  const tagsueber: number[] = [];
  const nachts: number[] = [];
  for (let i = 1; i < zeiten.length; i++) {
    const a = zeiten[i - 1];
    const b = zeiten[i];
    const abstand = b.getTime() - a.getTime();
    if (tagVon(a) === tagVon(b)) {
      tagsueber.push(abstand);
    } else {
      const folgetag = new Date(a);
      folgetag.setDate(folgetag.getDate() + 1);
      // Nur direkt aufeinanderfolgende Tage: Eine Lücke im Eintragen ist keine Nachtpause.
      if (tagVon(folgetag) === tagVon(b)) nachts.push(abstand);
    }
  }
  return {
    tagsueber,
    nachts,
    medianTag: tagsueber.length >= 3 ? median(tagsueber) : null,
    medianNacht: nachts.length >= 2 ? median(nachts) : null,
  };
}

export function formatDauer(ms: number, lang: Language): string {
  const minuten = Math.floor(ms / 60000);
  const h = Math.floor(minuten / 60);
  const m = minuten % 60;
  const [std, min] = lang === "de" ? ["Std.", "Min."] : ["h", "min"];
  if (h === 0) return `${m} ${min}`;
  return m === 0 ? `${h} ${std}` : `${h} ${std} ${m} ${min}`;
}

/** Ob die Pause im Bereich unseres Vorschlags liegt. Nur ein Hinweis, keine Wertung. */
export function imVorschlag(ms: number): boolean {
  return ms >= 4 * STUNDE;
}

/** „Min.“ am Satzende bekommt keinen zweiten Punkt. */
const punkt = (d: string) => (d.endsWith(".") ? d : `${d}.`);

interface Texte {
  titel: string;
  aus: string;
  vorschlag: string;
  einschalten: string;
  ausschalten: string;
  artikel: string;
  leer: string;
  seit: (uhrzeit: string) => string;
  erreicht: string;
  gegessen: string;
  korrigieren: string;
  korrigierenLabel: string;
  speichern: string;
  abbrechen: string;
  loeschen: string;
  tagsueber: (dauer: string, n: number) => string;
  nachts: (dauer: string) => string;
  zuWenig: string;
  nichtFuer: string;
  lokal: string;
}

export const ESSENSPAUSE_TEXTE: Record<Language, Texte> = {
  de: {
    titel: "Essenspause",
    aus: "Der Timer zählt hoch, wie lange deine letzte Mahlzeit her ist. Mehr macht er nicht: kein Ziel, keine Serie, keine Bewertung.",
    vorschlag:
      "Unser Vorschlag zum Ausprobieren: drei Mahlzeiten und dazwischen 4 bis 5 Stunden ohne Snacks. Wir halten das für einen vernünftigen Ausgangspunkt. Als Regel belegt ist es nicht, Studien finden keinen klaren Vorteil von weniger oder mehr Mahlzeiten.",
    einschalten: "Timer einschalten",
    ausschalten: "Timer ausschalten",
    artikel: "Was über Essenspausen und Snacks bekannt ist →",
    leer: "Tippe nach dem Essen auf den Knopf. Ab dann zählt der Timer.",
    seit: (u) => `seit deiner letzten Mahlzeit um ${u} Uhr`,
    erreicht: "Das liegt im Bereich unseres Vorschlags.",
    gegessen: "Ich habe gerade gegessen",
    korrigieren: "Uhrzeit ändern",
    korrigierenLabel: "Uhrzeit der letzten Mahlzeit",
    speichern: "Übernehmen",
    abbrechen: "Abbrechen",
    loeschen: "Letzten Eintrag löschen",
    tagsueber: (d, n) => `Deine Abstände tagsüber in den letzten 7 Tagen: im Mittel ${d} (${n} Abstände).`,
    nachts: (d) => `Über Nacht im Mittel ${punkt(d)}`,
    zuWenig: "Nach ein paar Tagen steht hier, wie lang deine Abstände im Mittel sind.",
    nichtFuer:
      "Nicht gedacht für Schwangerschaft und Stillzeit, für Jugendliche im Wachstum und wenn Medikamente zu festen Mahlzeiten gehören. Fühlt sich Essen gerade nach Druck oder Kontrolle an, lass den Timer aus.",
    lokal: "Die Zeitpunkte bleiben auf diesem Gerät und werden nach 14 Tagen gelöscht.",
  },
  en: {
    titel: "Meal break",
    aus: "The timer counts up how long ago your last meal was. That's all it does: no goal, no streak, no rating.",
    vorschlag:
      "Our suggestion to try: three meals with 4 to 5 hours in between and no snacks. We think that's a sensible starting point. It isn't backed as a rule, though: studies find no clear advantage of eating fewer or more meals.",
    einschalten: "Turn on timer",
    ausschalten: "Turn off timer",
    artikel: "What is known about meal breaks and snacks →",
    leer: "Tap the button after eating. The timer starts counting from then.",
    seit: (u) => `since your last meal at ${u}`,
    erreicht: "That's within our suggested range.",
    gegessen: "I just ate",
    korrigieren: "Change time",
    korrigierenLabel: "Time of your last meal",
    speichern: "Apply",
    abbrechen: "Cancel",
    loeschen: "Delete last entry",
    tagsueber: (d, n) => `Your daytime gaps over the last 7 days: ${d} on average (${n} gaps).`,
    nachts: (d) => `Overnight ${d} on average.`,
    zuWenig: "After a few days you'll see your average gap here.",
    nichtFuer:
      "Not meant for pregnancy and breastfeeding, for teenagers who are still growing, or when medication has to be taken with set meals. If eating feels like pressure or control right now, leave the timer off.",
    lokal: "The times stay on this device and are deleted after 14 days.",
  },
  es: {
    titel: "Pausa entre comidas",
    aus: "El temporizador cuenta cuánto hace de tu última comida. Nada más: sin objetivo, sin rachas, sin valoración.",
    vorschlag:
      "Nuestra propuesta para probar: tres comidas y entre ellas de 4 a 5 horas sin picar. Nos parece un punto de partida razonable. Como regla no está demostrada: los estudios no encuentran una ventaja clara en comer menos o más veces.",
    einschalten: "Activar temporizador",
    ausschalten: "Desactivar temporizador",
    artikel: "Qué se sabe sobre las pausas entre comidas y el picoteo →",
    leer: "Toca el botón después de comer. A partir de ahí cuenta el temporizador.",
    seit: (u) => `desde tu última comida a las ${u}`,
    erreicht: "Está dentro de nuestra propuesta.",
    gegessen: "Acabo de comer",
    korrigieren: "Cambiar la hora",
    korrigierenLabel: "Hora de tu última comida",
    speichern: "Aplicar",
    abbrechen: "Cancelar",
    loeschen: "Borrar la última entrada",
    tagsueber: (d, n) => `Tus pausas durante el día en los últimos 7 días: de media ${d} (${n} pausas).`,
    nachts: (d) => `Por la noche, de media ${d}.`,
    zuWenig: "En unos días verás aquí la duración media de tus pausas.",
    nichtFuer:
      "No está pensado para el embarazo y la lactancia, para adolescentes en crecimiento ni cuando hay medicamentos que van con comidas fijas. Si ahora mismo comer te genera presión o control, deja el temporizador apagado.",
    lokal: "Las horas se quedan en este dispositivo y se borran a los 14 días.",
  },
};
