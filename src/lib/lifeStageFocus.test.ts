import { describe, expect, it } from "vitest";
import { partitionFocus, splitFocusItem } from "./lifeStageFocus";
import { LIFE_STAGES } from "./content";

describe("splitFocusItem", () => {
  it("erkennt einen Fall als Fall", () => {
    expect(splitFocusItem("Schwangerschaft: moderates Krafttraining")).toEqual({
      scenario: "Schwangerschaft",
      isDefault: false,
      text: "moderates Krafttraining",
    });
  });

  it("haelt laengere Faelle von kuerzeren auseinander", () => {
    // "Kinderwunsch/Schwangerschaft" darf nicht als "Schwangerschaft" gelten.
    expect(splitFocusItem("Kinderwunsch/Schwangerschaft: Folsäure, Jod").scenario).toBe(
      "Kinderwunsch/Schwangerschaft",
    );
    expect(splitFocusItem("Ohne Schwangerschaft/Stillzeit: wie Aufbaujahre").scenario).toBe(
      "Ohne Schwangerschaft/Stillzeit",
    );
  });

  it("haelt Inhalte mit Doppelpunkt fuer Inhalte", () => {
    // Genau hier waere eine Regel "alles vor dem ersten Doppelpunkt" gescheitert.
    for (const inhalt of [
      "Protein: 1,6–1,8 g pro kg Körpergewicht",
      "2x/Woche gezielt Stoßbelastung: Sprünge, Seilspringen, schwere Kniebeugen",
      "Kalzium: 1000 mg/Tag (Milchprodukte, angereicherte Pflanzendrinks, grünes Blattgemüse)",
    ]) {
      expect(splitFocusItem(inhalt)).toEqual({ isDefault: true, text: inhalt });
    }
  });
});

describe("partitionFocus auf den echten Inhalten", () => {
  it("laesst jeder Lebensphase mindestens einen allgemeinen Hinweis", () => {
    // Eine Seite, die nur Faelle zeigt, haette fuer die Mehrheit nichts zu sagen.
    for (const stage of LIFE_STAGES) {
      for (const liste of [stage.sport, stage.ernaehrung, stage.supplements]) {
        expect(partitionFocus(liste).general.length).toBeGreaterThan(0);
      }
    }
  });

  it("erkennt in den Kernjahren den Normalfall und die Sonderfaelle", () => {
    const kernjahre = LIFE_STAGES.find((s) => s.id === "familie");
    const { general, conditional } = partitionFocus(kernjahre!.sport);
    // "Ohne Kinderwunsch" ist der Normalfall und gehoert nach oben …
    expect(general.map((g) => g.scenario)).toEqual(["Ohne Kinderwunsch"]);
    // … Schwangerschaft und Postpartum darunter, als Faelle erkennbar.
    expect(conditional.map((c) => c.scenario)).toEqual(["Schwangerschaft", "Postpartum"]);
  });

  it("behandelt die Normalfall-Vorspaenne als allgemein", () => {
    expect(splitFocusItem("Ohne Kinderwunsch: wie Aufbaujahre").isDefault).toBe(true);
    expect(splitFocusItem("Ohne Schwangerschaft/Stillzeit: wie Aufbaujahre").isDefault).toBe(true);
    expect(splitFocusItem("Stillzeit: mehr Fluessigkeit").isDefault).toBe(false);
  });

  it("verliert keine Zeile", () => {
    for (const stage of LIFE_STAGES) {
      for (const liste of [stage.sport, stage.ernaehrung, stage.supplements]) {
        const { general, conditional } = partitionFocus(liste);
        expect(general.length + conditional.length).toBe(liste.length);
      }
    }
  });
});
