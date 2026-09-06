/**
 * Plausibilitätsgrenzen für die Körperdaten.
 *
 * Anlass: Gewicht, Größe, Alter und Zielgewicht waren im Onboarding mit
 * 65 kg / 168 cm / 30 Jahren vorbelegt. Wer den Schritt durchtippte, bekam ein
 * Kalorienziel und einen BMI, die für eine erfundene Durchschnittsperson
 * berechnet waren — ausgerechnet auf dem Bildschirm, der verspricht, dass
 * Portionsgrößen „zu dir passen, nicht zu einer Durchschnittsperson".
 *
 * Die Felder starten jetzt leer. Damit daraus keine neue Fehlerquelle wird
 * (leere oder unsinnige Werte sprengen die Nährstoffrechnung), prüft dieses
 * Modul die Eingaben — an einer Stelle, testbar, und mit denselben Grenzen wie
 * die `min`/`max`-Attribute der Felder.
 */

export interface BodyLimit {
  min: number;
  max: number;
}

export const BODY_LIMITS = {
  weightKg: { min: 30, max: 250 },
  heightCm: { min: 120, max: 220 },
  age: { min: 12, max: 99 },
  targetWeightKg: { min: 30, max: 250 },
} as const satisfies Record<string, BodyLimit>;

export type BodyField = keyof typeof BODY_LIMITS;

/** Was ein Zahlenfeld während der Eingabe enthalten kann — leer eingeschlossen. */
export type BodyValue = number | "";

export function isBodyValueValid(field: BodyField, value: BodyValue): boolean {
  if (value === "") return false;
  if (!Number.isFinite(value)) return false;
  const { min, max } = BODY_LIMITS[field];
  return value >= min && value <= max;
}

export interface BodyDraft {
  weightKg: BodyValue;
  heightCm: BodyValue;
  age: BodyValue;
  targetWeightKg: BodyValue;
}

/**
 * Pflichtfelder: Gewicht, Größe, Alter. Ohne sie lässt sich weder Kalorien-
 * noch Proteinziel berechnen.
 *
 * Das Zielgewicht ist ausdrücklich optional — wer keins im Kopf hat, soll nicht
 * gezwungen werden, sich eins auszudenken. Bleibt es leer, gilt das aktuelle
 * Gewicht, also „halten".
 */
export function requiredBodyDataComplete(draft: BodyDraft): boolean {
  return (
    isBodyValueValid("weightKg", draft.weightKg) &&
    isBodyValueValid("heightCm", draft.heightCm) &&
    isBodyValueValid("age", draft.age)
  );
}

/** Die Felder, die ausgefüllt sind, aber außerhalb der Grenzen liegen. */
export function outOfRangeFields(draft: BodyDraft): BodyField[] {
  return (Object.keys(BODY_LIMITS) as BodyField[]).filter(
    (field) => draft[field] !== "" && !isBodyValueValid(field, draft[field]),
  );
}

/** Macht aus dem Entwurf gespeicherte Werte; leeres Zielgewicht heißt „Gewicht halten". */
export function resolveBodyData(draft: BodyDraft): {
  weightKg: number;
  heightCm: number;
  age: number;
  targetWeightKg: number;
} {
  const weightKg = draft.weightKg === "" ? BODY_LIMITS.weightKg.min : Number(draft.weightKg);
  return {
    weightKg,
    heightCm: draft.heightCm === "" ? BODY_LIMITS.heightCm.min : Number(draft.heightCm),
    age: draft.age === "" ? BODY_LIMITS.age.min : Number(draft.age),
    targetWeightKg: draft.targetWeightKg === "" ? weightKg : Number(draft.targetWeightKg),
  };
}
