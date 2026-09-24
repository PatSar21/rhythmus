import { SUPPLEMENTS, type Supplement } from "./supplements";
import type { CustomSupplement, SupplementIntakeLog, SupplementOverride } from "./types";

/**
 * Die Supplementliste, wie die Nutzerin sie sieht.
 *
 * Vorher war die Liste in zwei Haelften geteilt: dreizehn feste Eintraege, an
 * denen sich nichts aendern liess, und daneben eigene, die nur einen Namen
 * tragen durften. Wer eine andere Dosierung nahm als die vorgegebene, hatte
 * keinen Ort dafuer.
 *
 * Jetzt ist es eine Liste. Die Vorgaben bleiben als Vorgaben erhalten — sie
 * stammen aus dem Blueprint-Protokoll und sollen nachvollziehbar bleiben —,
 * aber Dosierung und Notiz lassen sich ueberschreiben. Beides steht
 * nebeneinander, damit sich spaeter noch sagen laesst, welche Menge aus dem
 * Protokoll kommt und welche von ihr.
 *
 * Seit dem 24.09.2026 steht eine Vorgabe erst auf ihrer Liste, wenn sie sie
 * selbst uebernimmt. Vorher war das ganze Protokoll von Anfang an "ihre
 * Liste", und "Heute einnehmen" hakte je nach Zyklusphase Praeparate ab, ueber
 * die sie nie entschieden hatte — direkt ueber dem Hinweis, erst das Blutbild
 * abzuwarten.
 */
export interface Listeneintrag {
  id: string;
  name: string;
  /** Was angezeigt wird: die eigene Angabe, sonst die vorgegebene. */
  doseLabel: string;
  /** Die vorgegebene Dosierung, wenn sie ueberschrieben wurde — sonst `null`. */
  vorgabeDose: string | null;
  note: string | null;
  /** Steht auf ihrer Liste: eigene Eintraege immer, Vorgaben nur, wenn sie sie uebernommen hat. */
  aufListe: boolean;
  /** `null` bei eigenen Eintraegen: dann gibt es keine Wirkstoffliste. */
  quelle: Supplement | null;
  eigen: boolean;
}

function baueVorgabe(s: Supplement, o: SupplementOverride | undefined): Listeneintrag {
  const eigeneDose = o?.doseLabel?.trim();
  return {
    id: s.id,
    name: s.name,
    doseLabel: eigeneDose || s.doseLabel,
    vorgabeDose: eigeneDose ? s.doseLabel : null,
    note: o?.note?.trim() || null,
    aufListe: !!o?.adopted,
    quelle: s,
    eigen: false,
  };
}

function baueEigen(c: CustomSupplement): Listeneintrag {
  return {
    id: c.id,
    name: c.name,
    doseLabel: c.doseLabel?.trim() || "",
    vorgabeDose: null,
    note: c.note?.trim() || null,
    aufListe: true,
    quelle: null,
    eigen: true,
  };
}

/** Vorgaben und eigene Eintraege zu einer Liste, eigene zuletzt. */
export function baueListe(
  overrides: SupplementOverride[],
  customs: CustomSupplement[],
  vorgaben: Supplement[] = SUPPLEMENTS,
): Listeneintrag[] {
  const nachId = new Map(overrides.map((o) => [o.id, o]));
  return [...vorgaben.map((s) => baueVorgabe(s, nachId.get(s.id))), ...customs.map(baueEigen)];
}

/** Was sie selbst eingetragen oder uebernommen hat. */
export function meineListe(liste: Listeneintrag[]): Listeneintrag[] {
  return liste.filter((e) => e.aufListe);
}

/** Protokoll-Eintraege, die sie (noch) nicht uebernommen hat — zum Nachschlagen. */
export function protokollKatalog(liste: Listeneintrag[]): Listeneintrag[] {
  return liste.filter((e) => !e.aufListe);
}

/**
 * Einmaliger Umzug auf die Auswahl-Logik.
 *
 * Wer schon mit der Liste gearbeitet hat, soll sie nicht verlieren: Eine
 * Vorgabe gilt als uebernommen, wenn sie je als genommen abgehakt oder in Dosis
 * oder Notiz geaendert wurde. Ausgeblendetes bleibt draussen, auch wenn es
 * frueher einmal abgehakt war. `hidden` gibt es danach nicht mehr — was nicht
 * auf der Liste steht, steht im Katalog.
 */
export function uebernimmBisherigeAuswahl(
  overrides: SupplementOverride[],
  intakeLogs: SupplementIntakeLog[],
  vorgabeIds: string[] = SUPPLEMENTS.map((s) => s.id),
): SupplementOverride[] {
  const abgehakt = new Set(intakeLogs.flatMap((l) => l.takenIds));
  const nachId = new Map(overrides.map((o) => [o.id, o]));
  const ergebnis: SupplementOverride[] = [];
  for (const id of vorgabeIds) {
    const o = nachId.get(id);
    const geaendert = !!o?.doseLabel?.trim() || !!o?.note?.trim();
    const adopted = !o?.hidden && (o?.adopted || geaendert || abgehakt.has(id));
    const neu: SupplementOverride = { id };
    if (o?.doseLabel?.trim()) neu.doseLabel = o.doseLabel;
    if (o?.note?.trim()) neu.note = o.note;
    if (adopted) neu.adopted = true;
    if (Object.keys(neu).length > 1) ergebnis.push(neu);
  }
  return ergebnis;
}

/**
 * Eine Aenderung in die Liste der Abweichungen einarbeiten.
 *
 * Eintraege, an denen nichts mehr abweicht, fallen heraus — sonst wuechse die
 * Liste bei jedem Antippen, und eine spaetere Aenderung an der Vorgabe kaeme
 * nie mehr bei ihr an.
 */
export function setzeAbweichung(
  overrides: SupplementOverride[],
  id: string,
  patch: Partial<Omit<SupplementOverride, "id">>,
): SupplementOverride[] {
  const vorher = overrides.find((o) => o.id === id);
  const neu: SupplementOverride = { ...vorher, ...patch, id };
  if (!neu.doseLabel?.trim()) delete neu.doseLabel;
  if (!neu.note?.trim()) delete neu.note;
  if (!neu.adopted) delete neu.adopted;
  delete neu.hidden;

  const rest = overrides.filter((o) => o.id !== id);
  const leer = Object.keys(neu).length === 1; // nur noch die id
  return leer ? rest : [...rest, neu];
}
