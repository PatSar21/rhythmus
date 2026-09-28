import { describe, expect, it } from "vitest";
import { CYCLE_PHASES } from "./content";
import { foodEmoji } from "./emoji";

describe("Symbole je Listenzeile", () => {
  it("die Lebensmittel einer Phase tragen nicht alle dasselbe Symbol", () => {
    for (const phase of CYCLE_PHASES.filter((p) => p.lebensmittel.length > 1)) {
      const symbole = new Set(phase.lebensmittel.slice(0, 3).map(foodEmoji));
      expect(symbole.size, phase.id).toBeGreaterThan(1);
    }
  });

  it("ohne Treffer bleibt das bisherige Symbol", () => {
    expect(foodEmoji("xyz")).toBe("🥗");
  });
});
