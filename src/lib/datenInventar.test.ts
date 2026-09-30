import { describe, expect, it } from "vitest";
import { inventar } from "./datenInventar";

describe("Was Rhythmus über dich weiß", () => {
  const daten = {
    "rhythmus:periodLogs": JSON.stringify([
      { id: "a", startDate: "2026-08-03", endDate: "2026-08-07" },
      { id: "b", startDate: "2026-07-06", endDate: null },
    ]),
    "rhythmus:profile": JSON.stringify({ name: "Lea", age: 29, language: "de" }),
    "rhythmus-theme": "dark",
    "rhythmus:neuerSchluessel": "x",
    "fremde-app:etwas": "geht uns nichts an",
  };

  it("zeigt jeden Schlüssel dieser App, auch unbekannte, und nichts von anderen", () => {
    const keys = inventar(daten).map((z) => z.key);
    expect(keys).toEqual(["rhythmus:profile", "rhythmus:periodLogs", "rhythmus-theme", "rhythmus:neuerSchluessel"]);
  });

  it("zählt Listeneinträge und findet das früheste Datum", () => {
    const p = inventar(daten).find((z) => z.key === "rhythmus:periodLogs")!;
    expect(p.liste).toBe(true);
    expect(p.anzahl).toBe(2);
    expect(p.seit).toBe("2026-07-06");
    expect(p.gruppe).toBe("eintraege");
  });

  it("zeigt den Rohwert vollständig, Unbekanntes unter dem technischen Namen", () => {
    const z = inventar(daten);
    expect(z.find((x) => x.key === "rhythmus:profile")!.roh).toContain('"name": "Lea"');
    expect(z.find((x) => x.key === "rhythmus-theme")!.roh).toBe("dark");
    const neu = z.find((x) => x.key === "rhythmus:neuerSchluessel")!;
    expect(neu.label).toBe("rhythmus:neuerSchluessel");
    expect(neu.gruppe).toBe("technik");
  });

  it("zählt Bytes in UTF-8", () => {
    const z = inventar({ "rhythmus:x": "ä" })[0];
    expect(z.bytes).toBe("rhythmus:x".length + 2);
  });
});
