import { addDays, differenceInCalendarDays, format } from "date-fns";
import { getCycleInfo, parseLocalDateKey } from "./cycle";
import { SITE } from "./teilen";
import type { CyclePhaseId, EnergyCheckIn, Language, SymptomId } from "./types";

/**
 * Mit dem Partner teilen – ohne Konto, ohne Server.
 *
 * Am 30.09.2026 war eine Partner-Funktion verworfen worden, weil sie bei Flo
 * und Clue ein Konto und eine Synchronisation voraussetzt. Am 21.10.2026 kam
 * sie in dieser Form zurück: Die Daten stecken im Link selbst, hinter dem "#".
 * Diesen Teil schickt kein Browser an einen Server, auch Netlify sieht ihn
 * nicht. Rhythmus speichert also nichts, und es gibt nichts zu synchronisieren.
 *
 * Folgen, die die Nutzerin vor dem Teilen lesen muss (`PARTNER_TEXTE`):
 * - Ein verschickter Link lässt sich nicht zurückholen. Er läuft ab, aber die
 *   Daten stecken weiter darin, für alle, die ihn haben.
 * - Er ist eine Momentaufnahme: Beginnt ein neuer Zyklus, stimmt er nicht mehr.
 *
 * Die Leseseite rechnet den Zyklustag aus Beginn und Länge selbst weiter, aber
 * nur innerhalb des Zyklus, aus dem geteilt wurde – danach sagt sie, dass sie
 * es nicht mehr weiß, statt still im Kreis weiterzuzählen.
 */

export const PARTNER_VERSION = 1;
export const PARTNER_PFAD = "/partner";
export const GUELTIG_TAGE = [7, 30, 90] as const;

/** Was geteilt wird. Kurze Schlüssel, weil alles in der Adresse steht. */
export interface PartnerDaten {
  v: number;
  /** Sprache der Leseseite */
  l: Language;
  /** Erstellt am (yyyy-MM-dd) */
  c: string;
  /** Gültig bis einschließlich (yyyy-MM-dd) */
  b: string;
  /** Vorname, freiwillig */
  n?: string;
  /** Zyklus: Beginn der letzten Periode, Zykluslänge, Periodendauer */
  z?: { s: string; zl: number; ml: number; k?: number; g?: number };
  /** Energie an einem Tag (Momentaufnahme) */
  e?: { d: string; w: EnergyCheckIn["level"] };
  /** Symptome an einem Tag (Momentaufnahme) */
  y?: { d: string; s: SymptomId[] };
}

const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const SYMPTOM = /^[a-z_]{3,30}$/;
const ENERGIE = ["niedrig", "ok", "gut"] as const;
const SPRACHEN = ["de", "en", "es"] as const;

function zuBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function ausBase64Url(code: string): string {
  const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function partnerUrl(d: PartnerDaten): string {
  return `${SITE}${PARTNER_PFAD}#${zuBase64Url(JSON.stringify(d))}`;
}

const ganzzahl = (x: unknown, min: number, max: number) => typeof x === "number" && Number.isInteger(x) && x >= min && x <= max;

/**
 * Liest den Teil hinter dem "#". Alles, was nicht genau dem Format entspricht,
 * ergibt `null` – der Link kann von irgendwem verändert worden sein, und die
 * Seite zeigt dann lieber nichts als etwas Falsches.
 */
export function leseLink(hash: string): PartnerDaten | null {
  try {
    const roh = JSON.parse(ausBase64Url(hash.replace(/^#/, ""))) as Record<string, unknown>;
    if (roh.v !== PARTNER_VERSION) return null;
    if (!SPRACHEN.includes(roh.l as Language)) return null;
    if (typeof roh.c !== "string" || !DATUM.test(roh.c) || typeof roh.b !== "string" || !DATUM.test(roh.b)) return null;
    const d: PartnerDaten = { v: PARTNER_VERSION, l: roh.l as Language, c: roh.c, b: roh.b };
    if (roh.n !== undefined) {
      if (typeof roh.n !== "string" || roh.n.length > 40) return null;
      d.n = roh.n;
    }
    if (roh.z !== undefined) {
      const z = roh.z as Record<string, unknown>;
      if (typeof z.s !== "string" || !DATUM.test(z.s) || !ganzzahl(z.zl, 15, 60) || !ganzzahl(z.ml, 1, 14)) return null;
      if ((z.k !== undefined && !ganzzahl(z.k, 15, 60)) || (z.g !== undefined && !ganzzahl(z.g, 15, 60))) return null;
      d.z = { s: z.s, zl: z.zl as number, ml: z.ml as number, k: z.k as number | undefined, g: z.g as number | undefined };
    }
    if (roh.e !== undefined) {
      const e = roh.e as Record<string, unknown>;
      if (typeof e.d !== "string" || !DATUM.test(e.d) || !ENERGIE.includes(e.w as EnergyCheckIn["level"])) return null;
      d.e = { d: e.d, w: e.w as EnergyCheckIn["level"] };
    }
    if (roh.y !== undefined) {
      const y = roh.y as Record<string, unknown>;
      if (typeof y.d !== "string" || !DATUM.test(y.d) || !Array.isArray(y.s) || y.s.length > 20) return null;
      if (!y.s.every((s) => typeof s === "string" && SYMPTOM.test(s))) return null;
      d.y = { d: y.d, s: y.s as SymptomId[] };
    }
    return d;
  } catch {
    return null;
  }
}

export function gueltigBis(erstellt: Date, tage: number): string {
  return format(addDays(erstellt, tage), "yyyy-MM-dd");
}

/** Datum für die Anzeige, in der Sprache der Seite. */
export function datumText(iso: string, lang: Language): string {
  const locale = lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "de-DE";
  return parseLocalDateKey(iso).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
}

export function abgelaufen(d: PartnerDaten, heute: Date = new Date()): boolean {
  return format(heute, "yyyy-MM-dd") > d.b;
}

export type ZyklusAnsicht =
  | { art: "heute"; tag: number; phase: CyclePhaseId; periode: { frueh: Date; spaet: Date } }
  | { art: "veraltet" };

/**
 * Was die Leseseite zum Zyklus sagen kann. Nur bis zum spätesten erwarteten
 * Beginn der nächsten Periode; danach hat vermutlich ein neuer Zyklus begonnen,
 * von dem der Link nichts weiß.
 */
export function zyklusHeute(z: NonNullable<PartnerDaten["z"]>, heute: Date = new Date()): ZyklusAnsicht {
  const start = parseLocalDateKey(z.s);
  const spaetester = z.g ?? z.zl;
  const seit = differenceInCalendarDays(heute, start);
  if (seit < 0 || seit >= spaetester) return { art: "veraltet" };
  const info = getCycleInfo(z.s, z.zl, heute, z.ml);
  return {
    art: "heute",
    tag: seit + 1,
    phase: info.phase,
    periode: { frueh: addDays(start, z.k ?? z.zl), spaet: addDays(start, spaetester) },
  };
}

interface Texte {
  titel: string;
  einleitung: string;
  feldZyklus: string;
  feldZyklusHilfe: string;
  feldEnergie: string;
  feldSymptome: string;
  feldName: string;
  gueltig: string;
  tage: (n: number) => string;
  grenzenTitel: string;
  grenzen: string[];
  knopf: string;
  kopiert: string;
  nichts: string;
  nachricht: (name?: string) => string;
  ohneZyklus: string;
  // Leseseite
  von: (name?: string) => string;
  zyklustag: (n: number) => string;
  naechste: string;
  veraltet: string;
  energieAm: (datum: string) => string;
  symptomeAm: (datum: string) => string;
  hinweisFragen: string;
  rechnung: string;
  gueltigBis: (datum: string) => string;
  abgelaufenTitel: string;
  abgelaufenText: string;
  kaputtTitel: string;
  kaputtText: string;
  fuss: string;
  mehr: string;
}

export const PARTNER_TEXTE: Record<Language, Texte> = {
  de: {
    titel: "Mit deinem Partner teilen",
    einleitung:
      "Du erstellst einen Link, mit dem eine Person deiner Wahl sieht, was du hier auswählst. Ohne Konto und ohne App: Der Link öffnet eine Seite im Browser.",
    feldZyklus: "Zyklustag, Phase und Spanne bis zur nächsten Periode",
    feldZyklusHilfe: "Wird bis zum spätesten erwarteten Periodenbeginn weitergerechnet, danach nicht mehr.",
    feldEnergie: "Energie von heute",
    feldSymptome: "Symptome von heute",
    feldName: "Deinen Vornamen",
    gueltig: "Gültig für",
    tage: (n) => `${n} Tage`,
    grenzenTitel: "Bevor du teilst",
    grenzen: [
      "Die Angaben stecken im Link selbst. Rhythmus speichert sie nirgends, auch nicht auf einem Server.",
      "Wer den Link hat, sieht die Angaben. Leite ihn nur an die Person weiter, für die er gedacht ist.",
      "Ein verschickter Link lässt sich nicht zurückholen. Nach Ablauf zeigt die Seite nichts mehr an, die Angaben bleiben aber im Link enthalten.",
      "Energie und Symptome sind eine Momentaufnahme von heute. Für einen neuen Stand erstellst du einen neuen Link.",
    ],
    knopf: "Link erstellen und teilen",
    kopiert: "Link kopiert",
    nichts: "Wähle mindestens eine Angabe aus.",
    nachricht: (n) => (n ? `${n} teilt den Zyklus mit dir.` : "Ein Zyklus, mit dir geteilt."),
    ohneZyklus: "Du nutzt Rhythmus ohne Periode. Teilen lassen sich deshalb nur Energie und Symptome.",
    von: (n) => (n ? `${n} teilt mit dir` : "Mit dir geteilt"),
    zyklustag: (n) => `Zyklustag ${n} (errechnet)`,
    naechste: "Nächste Periode wahrscheinlich",
    veraltet:
      "Seit dem Teilen hat vermutlich ein neuer Zyklus begonnen. Dieser Link weiß davon nichts. Für den aktuellen Stand braucht es einen neuen Link.",
    energieAm: (d) => `Energie am ${d}`,
    symptomeAm: (d) => `Eingetragen am ${d}`,
    hinweisFragen:
      "Rhythmus beschreibt, was über die Zyklusphasen bekannt ist. Wie es ihr gerade geht, sagt keine Phase voraus. Das weiß nur sie, also frag sie.",
    rechnung: "Eine Rechnung, keine Messung. Nicht zur Verhütung geeignet.",
    gueltigBis: (d) => `Dieser Link gilt bis ${d}.`,
    abgelaufenTitel: "Dieser Link ist abgelaufen",
    abgelaufenText: "Wer ihn verschickt hat, kann einen neuen erstellen.",
    kaputtTitel: "Dieser Link ist unvollständig",
    kaputtText: "Vielleicht wurde er beim Kopieren abgeschnitten. Bitte um einen neuen Link.",
    fuss: "Geteilt mit Rhythmus. Die Angaben stehen nur in diesem Link, Rhythmus speichert sie nirgends.",
    mehr: "Mehr über den Zyklus",
  },
  en: {
    titel: "Share with your partner",
    einleitung:
      "You create a link that lets a person of your choice see what you select here. No account, no app: the link opens a page in the browser.",
    feldZyklus: "Cycle day, phase and range until your next period",
    feldZyklusHilfe: "Keeps counting until the latest expected start of your period, not after.",
    feldEnergie: "Today's energy",
    feldSymptome: "Today's symptoms",
    feldName: "Your first name",
    gueltig: "Valid for",
    tage: (n) => `${n} days`,
    grenzenTitel: "Before you share",
    grenzen: [
      "The details are inside the link itself. Rhythmus doesn't store them anywhere, not on a server either.",
      "Anyone with the link can see the details. Only pass it on to the person it's meant for.",
      "A link you've sent can't be taken back. Once it expires the page shows nothing, but the details are still contained in the link.",
      "Energy and symptoms are a snapshot of today. For an update, create a new link.",
    ],
    knopf: "Create and share link",
    kopiert: "Link copied",
    nichts: "Choose at least one detail.",
    nachricht: (n) => (n ? `${n} is sharing their cycle with you.` : "A cycle, shared with you."),
    ohneZyklus: "You use Rhythmus without periods, so only energy and symptoms can be shared.",
    von: (n) => (n ? `${n} is sharing with you` : "Shared with you"),
    zyklustag: (n) => `Cycle day ${n} (calculated)`,
    naechste: "Next period probably",
    veraltet:
      "A new cycle has probably started since this was shared. This link doesn't know about it. For the current state, a new link is needed.",
    energieAm: (d) => `Energy on ${d}`,
    symptomeAm: (d) => `Logged on ${d}`,
    hinweisFragen:
      "Rhythmus describes what is known about the cycle phases. No phase predicts how she's feeling right now. Only she knows that, so ask her.",
    rechnung: "A calculation, not a measurement. Not suitable for contraception.",
    gueltigBis: (d) => `This link is valid until ${d}.`,
    abgelaufenTitel: "This link has expired",
    abgelaufenText: "Whoever sent it can create a new one.",
    kaputtTitel: "This link is incomplete",
    kaputtText: "It may have been cut off when copying. Ask for a new link.",
    fuss: "Shared with Rhythmus. The details are only in this link; Rhythmus doesn't store them anywhere.",
    mehr: "More about the cycle",
  },
  es: {
    titel: "Compartir con tu pareja",
    einleitung:
      "Creas un enlace con el que una persona que elijas ve lo que selecciones aquí. Sin cuenta y sin app: el enlace abre una página en el navegador.",
    feldZyklus: "Día del ciclo, fase y margen hasta la próxima regla",
    feldZyklusHilfe: "Se sigue calculando hasta el inicio más tardío esperado de la regla, no después.",
    feldEnergie: "Energía de hoy",
    feldSymptome: "Síntomas de hoy",
    feldName: "Tu nombre",
    gueltig: "Válido durante",
    tage: (n) => `${n} días`,
    grenzenTitel: "Antes de compartir",
    grenzen: [
      "Los datos van dentro del propio enlace. Rhythmus no los guarda en ningún sitio, tampoco en un servidor.",
      "Quien tenga el enlace ve los datos. Pásalo solo a la persona a la que va dirigido.",
      "Un enlace enviado no se puede recuperar. Cuando caduca, la página ya no muestra nada, pero los datos siguen dentro del enlace.",
      "La energía y los síntomas son una instantánea de hoy. Para actualizar, crea un enlace nuevo.",
    ],
    knopf: "Crear y compartir enlace",
    kopiert: "Enlace copiado",
    nichts: "Elige al menos un dato.",
    nachricht: (n) => (n ? `${n} comparte su ciclo contigo.` : "Un ciclo compartido contigo."),
    ohneZyklus: "Usas Rhythmus sin regla, así que solo se pueden compartir la energía y los síntomas.",
    von: (n) => (n ? `${n} comparte contigo` : "Compartido contigo"),
    zyklustag: (n) => `Día del ciclo ${n} (calculado)`,
    naechste: "Próxima regla probablemente",
    veraltet:
      "Desde que se compartió, probablemente ha empezado un ciclo nuevo. Este enlace no lo sabe. Para ver el estado actual hace falta un enlace nuevo.",
    energieAm: (d) => `Energía el ${d}`,
    symptomeAm: (d) => `Anotado el ${d}`,
    hinweisFragen:
      "Rhythmus describe lo que se sabe de las fases del ciclo. Ninguna fase predice cómo se siente ahora. Eso solo lo sabe ella, así que pregúntale.",
    rechnung: "Un cálculo, no una medición. No sirve como método anticonceptivo.",
    gueltigBis: (d) => `Este enlace es válido hasta el ${d}.`,
    abgelaufenTitel: "Este enlace ha caducado",
    abgelaufenText: "Quien lo envió puede crear uno nuevo.",
    kaputtTitel: "Este enlace está incompleto",
    kaputtText: "Puede que se cortara al copiarlo. Pide un enlace nuevo.",
    fuss: "Compartido con Rhythmus. Los datos solo están en este enlace; Rhythmus no los guarda en ningún sitio.",
    mehr: "Más sobre el ciclo",
  },
};
