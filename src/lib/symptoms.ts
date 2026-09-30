import type { SymptomId } from "./types";

export type SymptomGruppe = "koerper" | "stimmung" | "wechseljahre" | "blutung";

/**
 * Alle Eintraege im Reiter "Symptome", gruppiert wie im Handoff v4.
 * "Dein Muster" prueft davon nur die Reihen in `SYMPTOME_GEPRUEFT` (lib/muster) –
 * fuer die ist die Fehlalarmrate per Simulation belegt.
 */
export const SYMPTOM_OPTIONS: { id: SymptomId; label: string; gruppe: SymptomGruppe }[] = [
  { id: "kraempfe", label: "Krämpfe", gruppe: "koerper" },
  { id: "kopfschmerz", label: "Kopfschmerz", gruppe: "koerper" },
  { id: "rueckenschmerz", label: "Rückenschmerzen", gruppe: "koerper" },
  { id: "brustspannen", label: "Brustspannen", gruppe: "koerper" },
  { id: "blaehbauch", label: "Blähbauch", gruppe: "koerper" },
  { id: "unreine_haut", label: "Unreine Haut", gruppe: "koerper" },
  { id: "muedigkeit", label: "Müdigkeit", gruppe: "koerper" },
  { id: "heisshunger", label: "Heißhunger", gruppe: "koerper" },
  { id: "gute_laune", label: "Gute Laune", gruppe: "stimmung" },
  { id: "gereizt", label: "Gereizt", gruppe: "stimmung" },
  { id: "niedergeschlagen", label: "Niedergeschlagen", gruppe: "stimmung" },
  { id: "aengstlich", label: "Ängstlich", gruppe: "stimmung" },
  { id: "hitzewallung", label: "Hitzewallungen", gruppe: "wechseljahre" },
  { id: "nachtschweiss", label: "Nachtschweiß", gruppe: "wechseljahre" },
  { id: "schlafprobleme", label: "Schlafprobleme", gruppe: "wechseljahre" },
  { id: "herzklopfen", label: "Herzklopfen", gruppe: "wechseljahre" },
  { id: "gelenkschmerzen", label: "Gelenkschmerzen", gruppe: "wechseljahre" },
  { id: "konzentration", label: "Konzentrationsprobleme", gruppe: "wechseljahre" },
  { id: "blutung_schmier", label: "Schmierblutung", gruppe: "blutung" },
  { id: "blutung_leicht", label: "Leicht", gruppe: "blutung" },
  { id: "blutung_mittel", label: "Mittel", gruppe: "blutung" },
  { id: "blutung_stark", label: "Stark", gruppe: "blutung" },
];

export const SYMPTOM_GRUPPEN: { id: SymptomGruppe; label: string }[] = [
  { id: "koerper", label: "Körper" },
  { id: "stimmung", label: "Stimmung" },
  { id: "wechseljahre", label: "Wechseljahre" },
  { id: "blutung", label: "Blutung" },
];

export const BLUTUNG_IDS: SymptomId[] = ["blutung_schmier", "blutung_leicht", "blutung_mittel", "blutung_stark"];

/** Skala fuer den Zyklusbericht (Handoff v4): Schmier 0,5 · Leicht 1 · Mittel 2 · Stark 3. */
export const BLUTUNG_WERT: Partial<Record<SymptomId, number>> = {
  blutung_schmier: 0.5,
  blutung_leicht: 1,
  blutung_mittel: 2,
  blutung_stark: 3,
};

export const WECHSELJAHRE_IDS: SymptomId[] = SYMPTOM_OPTIONS.filter((s) => s.gruppe === "wechseljahre").map((s) => s.id);

/**
 * Die Gruppe "Wechseljahre" erscheint in den Lebensphasen Perimenopause und
 * Menopause – und immer dann, wenn an dem Tag schon etwas daraus eingetragen
 * ist, damit ein Wechsel der Lebensphase keine Einträge versteckt.
 */
export function sichtbareGruppen(lifeStage: string, heute: SymptomId[]): typeof SYMPTOM_GRUPPEN {
  const zeigen = lifeStage === "perimenopause" || lifeStage === "menopause" || heute.some((s) => WECHSELJAHRE_IDS.includes(s));
  return SYMPTOM_GRUPPEN.filter((g) => g.id !== "wechseljahre" || zeigen);
}

export function istBlutung(id: SymptomId): boolean {
  return BLUTUNG_IDS.includes(id);
}

export function symptomLabel(id: SymptomId): string {
  return SYMPTOM_OPTIONS.find((s) => s.id === id)?.label ?? id;
}
