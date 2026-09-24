import { describe, expect, it } from "vitest";
import { ausgeblendete, baueListe, setzeAbweichung, sichtbare } from "./supplementList";
import type { Supplement } from "./supplements";
import type { CustomSupplement, SupplementOverride } from "./types";

const VORGABEN: Supplement[] = [
  { id: "a", name: "Omega-3", doseLabel: "1 Kapsel", vegan: true, ingredients: [] },
  { id: "b", name: "Magnesium", doseLabel: "200 mg", vegan: true, ingredients: [] },
];

describe("baueListe", () => {
  it("zeigt ohne Aenderungen die Vorgaben", () => {
    const liste = baueListe([], [], VORGABEN);
    expect(liste.map((e) => [e.name, e.doseLabel, e.vorgabeDose])).toEqual([
      ["Omega-3", "1 Kapsel", null],
      ["Magnesium", "200 mg", null],
    ]);
  });

  it("zeigt die eigene Dosierung und behaelt die vorgegebene daneben", () => {
    // Sonst liesse sich spaeter nicht mehr sagen, welche Menge aus dem
    // Protokoll kommt und welche von ihr.
    const liste = baueListe([{ id: "a", doseLabel: "2 Kapseln" }], [], VORGABEN);
    expect(liste[0].doseLabel).toBe("2 Kapseln");
    expect(liste[0].vorgabeDose).toBe("1 Kapsel");
  });

  it("haengt eigene Eintraege hinten an", () => {
    const eigene: CustomSupplement[] = [{ id: "x", name: "Vitamin C", doseLabel: "500 mg", note: "von der Ärztin" }];
    const liste = baueListe([], eigene, VORGABEN);
    expect(liste).toHaveLength(3);
    expect(liste[2]).toMatchObject({ name: "Vitamin C", doseLabel: "500 mg", note: "von der Ärztin", eigen: true });
    expect(liste[2].quelle).toBeNull();
  });

  it("trennt Sichtbares von Ausgeblendetem", () => {
    const liste = baueListe([{ id: "b", hidden: true }], [], VORGABEN);
    expect(sichtbare(liste).map((e) => e.id)).toEqual(["a"]);
    expect(ausgeblendete(liste).map((e) => e.id)).toEqual(["b"]);
  });

  it("behandelt Leerzeichen wie keine Angabe", () => {
    const liste = baueListe([{ id: "a", doseLabel: "   ", note: "  " }], [], VORGABEN);
    expect(liste[0].doseLabel).toBe("1 Kapsel");
    expect(liste[0].vorgabeDose).toBeNull();
    expect(liste[0].note).toBeNull();
  });
});

describe("setzeAbweichung", () => {
  it("legt eine Abweichung an", () => {
    expect(setzeAbweichung([], "a", { doseLabel: "2 Kapseln" })).toEqual([{ id: "a", doseLabel: "2 Kapseln" }]);
  });

  it("ergaenzt eine bestehende, ohne die andere Angabe zu verlieren", () => {
    const vorher: SupplementOverride[] = [{ id: "a", doseLabel: "2 Kapseln" }];
    expect(setzeAbweichung(vorher, "a", { note: "morgens" })).toEqual([
      { id: "a", doseLabel: "2 Kapseln", note: "morgens" },
    ]);
  });

  it("wirft den Eintrag weg, wenn nichts mehr abweicht", () => {
    // Sonst wuechse die Liste bei jedem Antippen, und eine spaetere Aenderung
    // an der Vorgabe kaeme nie mehr bei ihr an.
    const vorher: SupplementOverride[] = [{ id: "a", doseLabel: "2 Kapseln" }];
    expect(setzeAbweichung(vorher, "a", { doseLabel: "" })).toEqual([]);
  });

  it("laesst andere Eintraege in Ruhe", () => {
    const vorher: SupplementOverride[] = [{ id: "a", hidden: true }, { id: "b", note: "x" }];
    const nachher = setzeAbweichung(vorher, "a", { hidden: false });
    expect(nachher).toEqual([{ id: "b", note: "x" }]);
  });
});
