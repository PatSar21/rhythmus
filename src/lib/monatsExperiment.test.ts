import { describe, expect, it } from "vitest";
import { VORLAGEN } from "./experimente";
import {
  MINDESTZAHL,
  MONATS_EXPERIMENTE,
  abgabeAus,
  aktuellesMonatsExperiment,
  gesamtbild,
  nimmtAn,
  pruefeAbgabe,
  zaehle,
  zuLoeschen,
} from "./monatsExperiment";
import { frageLink } from "./rueckmeldung";
import { SOURCES } from "./sources";

describe("Monats-Experiment", () => {
  it("jeder Monat hat eine Gewohnheits-Vorlage, Belege und Texte in drei Sprachen", () => {
    const ids = MONATS_EXPERIMENTE.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MONATS_EXPERIMENTE) {
      const v = VORLAGEN.find((x) => x.id === m.vorlage);
      expect(v?.art, m.id).toBe("gewohnheit"); // funktioniert auch ohne Periode
      expect(m.belege.length, m.id).toBeGreaterThan(0);
      for (const b of m.belege) expect(SOURCES[b], `${m.id}: ${b}`).toBeDefined();
      for (const l of ["de", "en", "es"] as const) expect(m.wissen[l].length, `${m.id}/${l}`).toBeGreaterThan(80);
      expect(m.annahmeBis > `${m.monat}-28`, m.id).toBe(true);
    }
  });

  it("findet das Experiment des laufenden Monats", () => {
    expect(aktuellesMonatsExperiment(new Date(2026, 9, 22))?.id).toBe("2026-10-koffein");
    expect(aktuellesMonatsExperiment(new Date(2026, 11, 3))?.id).toBe("2026-12-spaziergang");
    expect(aktuellesMonatsExperiment(new Date(2030, 0, 1))).toBeNull();
  });

  it("schickt nur ein grobes Ergebnis, und nur wenn es eins gibt", () => {
    expect(abgabeAus({ stand: "fertig", unterschied: true })).toBe("ja");
    expect(abgabeAus({ stand: "fertig", unterschied: false })).toBe("nein");
    expect(abgabeAus({ stand: "zu_wenig" })).toBe("unklar");
    expect(abgabeAus({ stand: "laeuft" })).toBeNull();
  });

  it("nimmt nur bekannte Experimente im Annahmezeitraum und nur die drei Werte an", () => {
    const tag = new Date(2026, 10, 15);
    expect(pruefeAbgabe({ id: "2026-10-koffein", ergebnis: "ja" }, tag)).toEqual({ id: "2026-10-koffein", ergebnis: "ja" });
    expect(pruefeAbgabe({ id: "2026-10-koffein", ergebnis: "vielleicht" }, tag)).toBeNull();
    expect(pruefeAbgabe({ id: "erfunden", ergebnis: "ja" }, tag)).toBeNull();
    expect(pruefeAbgabe({ id: "2026-10-koffein", ergebnis: "ja", extra: "x" }, tag)).not.toBeNull();
    expect(pruefeAbgabe("ja", tag)).toBeNull();
    expect(nimmtAn("2026-10-koffein", new Date(2026, 8, 30))).toBe(false); // vor dem Start
    expect(nimmtAn("2026-10-koffein", new Date(2026, 11, 31))).toBe(true);
    expect(nimmtAn("2026-10-koffein", new Date(2027, 0, 1))).toBe(false); // nach Annahmeschluss
  });

  it("zählt über die Schlüssel und zeigt unter der Mindestzahl nichts", () => {
    const k = (e: string, n: number) => Array.from({ length: n }, (_, i) => `2026-10-koffein/${e}/${i}`);
    const wenige = zaehle([...k("ja", 10), ...k("nein", 5), "2026-11-bildschirm/ja/x", "2026-10-koffein/kaputt/y"], "2026-10-koffein");
    expect(wenige).toEqual({ n: 15, ja: 10, nein: 5, unklar: 0 });
    expect(gesamtbild(wenige)).toEqual({ genug: false, mindest: MINDESTZAHL });
    const genug = zaehle([...k("ja", 12), ...k("nein", 15), ...k("unklar", 3)], "2026-10-koffein");
    expect(gesamtbild(genug)).toEqual({ genug: true, zaehlung: { n: 30, ja: 12, nein: 15, unklar: 3 } });
  });

  it("löscht Abgaben zwei Jahre nach Annahmeschluss", () => {
    expect(zuLoeschen(new Date(2028, 11, 31))).toEqual([]);
    expect(zuLoeschen(new Date(2029, 0, 1))).toEqual(["2026-10-koffein"]);
  });
});

describe("Von euch gefragt", () => {
  it("ist ein Mail-Entwurf an uns, ohne Daten aus der App", () => {
    const link = frageLink("de");
    expect(link.startsWith("mailto:contact@rhythmus.app?subject=")).toBe(true);
    const body = decodeURIComponent(link.split("body=")[1]);
    expect(body).toContain("Was möchtest du wissen?");
    expect(body).not.toMatch(/rhythmus:|periodLogs|checkIns|\d+\.\d+\.\d+/);
  });
});
