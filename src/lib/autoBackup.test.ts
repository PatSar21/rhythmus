import { describe, expect, it } from "vitest";
import { ABSTAND_TAGE, sollSicherungSchreiben, tageSeitSicherung } from "./autoBackup";

const JETZT = new Date("2026-09-20T12:00:00Z");
const vorTagen = (n: number) => new Date(JETZT.getTime() - n * 86_400_000).toISOString();

describe("sollSicherungSchreiben", () => {
  it("sichert nicht, solange nichts eingetragen ist", () => {
    expect(sollSicherungSchreiben({ letzteSicherung: null, jetzt: JETZT, hatDaten: false })).toBe(false);
  });

  it("sichert beim ersten Mal sofort", () => {
    expect(sollSicherungSchreiben({ letzteSicherung: null, jetzt: JETZT, hatDaten: true })).toBe(true);
  });

  it("wartet den Abstand ab", () => {
    expect(
      sollSicherungSchreiben({ letzteSicherung: vorTagen(ABSTAND_TAGE - 1), jetzt: JETZT, hatDaten: true }),
    ).toBe(false);
    expect(
      sollSicherungSchreiben({ letzteSicherung: vorTagen(ABSTAND_TAGE), jetzt: JETZT, hatDaten: true }),
    ).toBe(true);
  });

  it("schreibt neu, wenn der Merker unlesbar ist", () => {
    expect(sollSicherungSchreiben({ letzteSicherung: "kaputt", jetzt: JETZT, hatDaten: true })).toBe(true);
  });

  it("schreibt neu, statt nach einer zurückgestellten Uhr nie wieder zu sichern", () => {
    const zukunft = new Date(JETZT.getTime() + 5 * 86_400_000).toISOString();
    expect(sollSicherungSchreiben({ letzteSicherung: zukunft, jetzt: JETZT, hatDaten: true })).toBe(true);
  });
});

describe("tageSeitSicherung", () => {
  it("gibt null zurück, solange nie gesichert wurde", () => {
    expect(tageSeitSicherung(null, JETZT)).toBe(null);
  });

  it("zählt volle Tage", () => {
    expect(tageSeitSicherung(vorTagen(3), JETZT)).toBe(3);
    expect(tageSeitSicherung(JETZT.toISOString(), JETZT)).toBe(0);
  });

  it("gibt bei unlesbarem Merker null zurück statt NaN", () => {
    expect(tageSeitSicherung("kaputt", JETZT)).toBe(null);
  });
});
