import { describe, expect, it } from "vitest";
import { CYCLE_PHASES, LIFE_STAGES } from "./content";
import { foodEmoji, sportEmoji } from "./emoji";

describe("Symbole je Listenzeile", () => {
  it("die Lebensmittel einer Phase tragen nicht alle dasselbe Symbol", () => {
    for (const phase of CYCLE_PHASES.filter((p) => p.lebensmittel.length > 1)) {
      const symbole = new Set(phase.lebensmittel.slice(0, 3).map(foodEmoji));
      expect(symbole.size, phase.id).toBeGreaterThan(1);
    }
  });

  it("der Trainingsfokus einer Lebensphase ebenso", () => {
    for (const stage of LIFE_STAGES) {
      const symbole = new Set(stage.sport.map(sportEmoji));
      expect(symbole.size, stage.id).toBeGreaterThan(1);
    }
  });

  it("ohne Treffer bleibt das bisherige Symbol", () => {
    expect(foodEmoji("xyz")).toBe("🥗");
    expect(sportEmoji("xyz")).toBe("🎯");
  });
});
