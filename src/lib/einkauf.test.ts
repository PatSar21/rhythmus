import { describe, expect, it } from "vitest";
import { RECIPES } from "./recipes";
import { baueEinkauf, bereichVon } from "./einkauf";

describe("Wocheneinkauf", () => {
  it("ordnet typische Zutaten dem richtigen Bereich zu", () => {
    expect(bereichVon("Blattspinat")).toBe("obst_gemuese");
    expect(bereichVon("Grüne Bohnen")).toBe("obst_gemuese");
    expect(bereichVon("Weiße Bohnen (Dose)")).toBe("getreide");
    expect(bereichVon("Haferflocken")).toBe("getreide");
    expect(bereichVon("Räuchertofu")).toBe("kuehl");
    expect(bereichVon("Erbsen (TK)")).toBe("kuehl");
    expect(bereichVon("Joghurt")).toBe("kuehl");
    expect(bereichVon("Olivenöl")).toBe("vorrat");
    expect(bereichVon("Kürbiskerne")).toBe("vorrat");
  });

  it("zaehlt gleiche Zutaten ueber die Tage zusammen und nennt die Tage", () => {
    const porridge = RECIPES.find((r) => r.title === "Porridge mit Leinsamen und Beeren")!;
    const liste = baueEinkauf(
      [
        { datum: new Date(2026, 8, 28), rawRecipes: [porridge] },
        { datum: new Date(2026, 8, 29), rawRecipes: [porridge] },
      ],
      "omnivor",
      1,
      "de",
    );
    const hafer = liste.find((p) => p.name === "Haferflocken")!;
    expect(hafer.menge).toBe("100 g");
    expect(hafer.tage).toHaveLength(2);
    expect(liste.some((p) => /optional/i.test(p.name))).toBe(false);
  });

  it("nimmt fuer vegan die veganen Zutaten", () => {
    const porridge = RECIPES.find((r) => r.title === "Porridge mit Leinsamen und Beeren")!;
    const liste = baueEinkauf([{ datum: new Date(), rawRecipes: [porridge] }], "vegan", 1, "de");
    expect(liste.map((p) => p.name)).toContain("Pflanzendrink");
    expect(liste.map((p) => p.name)).not.toContain("Milch oder Pflanzendrink");
  });
});
