import { describe, expect, it } from "vitest";
import { baueListe, meineListe, protokollKatalog, setzeAbweichung, uebernimmBisherigeAuswahl } from "./supplementList";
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

  it("setzt ohne ihr Zutun nichts auf ihre Liste", () => {
    // Das Protokoll ist ein Katalog, keine Vorbelegung.
    const liste = baueListe([], [], VORGABEN);
    expect(meineListe(liste)).toEqual([]);
    expect(protokollKatalog(liste).map((e) => e.id)).toEqual(["a", "b"]);
  });

  it("trennt Uebernommenes vom Katalog, eigene Eintraege stehen immer auf der Liste", () => {
    const eigene: CustomSupplement[] = [{ id: "x", name: "Vitamin C" }];
    const liste = baueListe([{ id: "b", adopted: true }], eigene, VORGABEN);
    expect(meineListe(liste).map((e) => e.id)).toEqual(["b", "x"]);
    expect(protokollKatalog(liste).map((e) => e.id)).toEqual(["a"]);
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
    const vorher: SupplementOverride[] = [{ id: "a", adopted: true }, { id: "b", note: "x" }];
    const nachher = setzeAbweichung(vorher, "a", { adopted: false });
    expect(nachher).toEqual([{ id: "b", note: "x" }]);
  });

  it("behaelt die eigene Dosis, wenn sie einen Eintrag von der Liste nimmt", () => {
    // Uebernimmt sie ihn spaeter wieder, ist ihre Angabe noch da.
    const vorher: SupplementOverride[] = [{ id: "a", adopted: true, doseLabel: "2 Kapseln" }];
    expect(setzeAbweichung(vorher, "a", { adopted: false })).toEqual([{ id: "a", doseLabel: "2 Kapseln" }]);
  });
});

describe("uebernimmBisherigeAuswahl", () => {
  const IDS = ["a", "b", "c"];

  it("uebernimmt nichts, wenn sie die Liste nie benutzt hat", () => {
    expect(uebernimmBisherigeAuswahl([], [], IDS)).toEqual([]);
  });

  it("uebernimmt, was je abgehakt wurde", () => {
    const logs = [{ date: "2026-09-01", takenIds: ["b", "eigen-1"] }];
    expect(uebernimmBisherigeAuswahl([], logs, IDS)).toEqual([{ id: "b", adopted: true }]);
  });

  it("uebernimmt, was sie in Dosis oder Notiz geaendert hat, und behaelt die Angabe", () => {
    const vorher: SupplementOverride[] = [{ id: "a", doseLabel: "2 Kapseln" }, { id: "c", note: "abends" }];
    expect(uebernimmBisherigeAuswahl(vorher, [], IDS)).toEqual([
      { id: "a", doseLabel: "2 Kapseln", adopted: true },
      { id: "c", note: "abends", adopted: true },
    ]);
  });

  it("laesst Ausgeblendetes draussen, auch wenn es frueher abgehakt war", () => {
    const vorher: SupplementOverride[] = [{ id: "b", hidden: true }];
    const logs = [{ date: "2026-08-01", takenIds: ["b"] }];
    expect(uebernimmBisherigeAuswahl(vorher, logs, IDS)).toEqual([]);
  });

  it("aendert nichts, wenn es ein zweites Mal laeuft", () => {
    const einmal = uebernimmBisherigeAuswahl([{ id: "a", note: "x" }], [{ date: "2026-09-01", takenIds: ["b"] }], IDS);
    expect(uebernimmBisherigeAuswahl(einmal, [], IDS)).toEqual(einmal);
  });
});
