import { describe, expect, it } from "vitest";
import {
  BODY_LIMITS,
  isBodyValueValid,
  outOfRangeFields,
  requiredBodyDataComplete,
  resolveBodyData,
  type BodyDraft,
} from "./bodyData";

const LEER: BodyDraft = { weightKg: "", heightCm: "", age: "", targetWeightKg: "" };
const GEFUELLT: BodyDraft = { weightKg: 62, heightCm: 170, age: 34, targetWeightKg: 60 };

describe("isBodyValueValid", () => {
  it("haelt ein leeres Feld nicht fuer gueltig", () => {
    // Genau der Zustand, in dem die Felder jetzt starten.
    expect(isBodyValueValid("weightKg", "")).toBe(false);
  });

  it("akzeptiert die Grenzen selbst", () => {
    for (const feld of ["weightKg", "heightCm", "age", "targetWeightKg"] as const) {
      expect(isBodyValueValid(feld, BODY_LIMITS[feld].min)).toBe(true);
      expect(isBodyValueValid(feld, BODY_LIMITS[feld].max)).toBe(true);
    }
  });

  it("weist Unsinn ab, der sich sonst in die Naehrstoffrechnung fortpflanzt", () => {
    expect(isBodyValueValid("heightCm", 16)).toBe(false); // Vertipper: 168 → 16
    expect(isBodyValueValid("weightKg", 0)).toBe(false);
    expect(isBodyValueValid("age", 300)).toBe(false);
    expect(isBodyValueValid("weightKg", Number.NaN)).toBe(false);
  });
});

describe("requiredBodyDataComplete", () => {
  it("verlangt Gewicht, Groesse und Alter", () => {
    expect(requiredBodyDataComplete(LEER)).toBe(false);
    expect(requiredBodyDataComplete({ ...LEER, weightKg: 62 })).toBe(false);
    expect(requiredBodyDataComplete({ ...LEER, weightKg: 62, heightCm: 170 })).toBe(false);
    expect(requiredBodyDataComplete({ ...LEER, weightKg: 62, heightCm: 170, age: 34 })).toBe(true);
  });

  it("verlangt KEIN Zielgewicht", () => {
    // Wer keins im Kopf hat, soll sich keins ausdenken muessen.
    expect(requiredBodyDataComplete({ weightKg: 62, heightCm: 170, age: 34, targetWeightKg: "" })).toBe(true);
  });
});

describe("outOfRangeFields", () => {
  it("meldet nur ausgefuellte Felder", () => {
    // Ein leeres Feld ist unvollstaendig, aber kein Fehler — sonst leuchtete
    // beim Oeffnen des Schritts sofort alles rot.
    expect(outOfRangeFields(LEER)).toEqual([]);
  });

  it("meldet ausgefuellte Felder ausserhalb der Grenzen", () => {
    expect(outOfRangeFields({ ...GEFUELLT, heightCm: 16 })).toEqual(["heightCm"]);
    expect(outOfRangeFields({ ...GEFUELLT, weightKg: 5, age: 200 }).sort()).toEqual(["age", "weightKg"]);
  });
});

describe("resolveBodyData", () => {
  it("setzt ein leeres Zielgewicht auf das aktuelle Gewicht", () => {
    const werte = resolveBodyData({ weightKg: 62, heightCm: 170, age: 34, targetWeightKg: "" });
    expect(werte.targetWeightKg).toBe(62);
  });

  it("laesst gesetzte Werte unveraendert", () => {
    expect(resolveBodyData(GEFUELLT)).toEqual({ weightKg: 62, heightCm: 170, age: 34, targetWeightKg: 60 });
  });
});
