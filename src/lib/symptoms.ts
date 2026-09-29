import type { SymptomId } from "./types";

export type SymptomGruppe = "koerper" | "stimmung" | "blutung";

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
  { id: "blutung_schmier", label: "Schmierblutung", gruppe: "blutung" },
  { id: "blutung_leicht", label: "Leicht", gruppe: "blutung" },
  { id: "blutung_mittel", label: "Mittel", gruppe: "blutung" },
  { id: "blutung_stark", label: "Stark", gruppe: "blutung" },
];

export const SYMPTOM_GRUPPEN: { id: SymptomGruppe; label: string }[] = [
  { id: "koerper", label: "Körper" },
  { id: "stimmung", label: "Stimmung" },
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

export function istBlutung(id: SymptomId): boolean {
  return BLUTUNG_IDS.includes(id);
}

export function symptomLabel(id: SymptomId): string {
  return SYMPTOM_OPTIONS.find((s) => s.id === id)?.label ?? id;
}
