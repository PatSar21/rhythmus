import { SUPPLEMENTS, type Supplement } from "./supplements";
import type { CustomSupplement, SupplementOverride } from "./types";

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
 * aber Dosierung und Notiz lassen sich ueberschreiben und Eintraege
 * ausblenden. Beides steht nebeneinander, damit sich spaeter noch sagen
 * laesst, welche Menge aus dem Protokoll kommt und welche von ihr.
 */
export interface Listeneintrag {
  id: string;
  name: string;
  /** Was angezeigt wird: die eigene Angabe, sonst die vorgegebene. */
  doseLabel: string;
  /** Die vorgegebene Dosierung, wenn sie ueberschrieben wurde — sonst `null`. */
  vorgabeDose: string | null;
  note: string | null;
  hidden: boolean;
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
    hidden: !!o?.hidden,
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
    hidden: false,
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

/** Was auf der Seite steht. */
export function sichtbare(liste: Listeneintrag[]): Listeneintrag[] {
  return liste.filter((e) => !e.hidden);
}

/** Was ausgeblendet wurde — die Seite bietet es zum Zurueckholen an. */
export function ausgeblendete(liste: Listeneintrag[]): Listeneintrag[] {
  return liste.filter((e) => e.hidden);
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
  if (!neu.hidden) delete neu.hidden;

  const rest = overrides.filter((o) => o.id !== id);
  const leer = Object.keys(neu).length === 1; // nur noch die id
  return leer ? rest : [...rest, neu];
}
