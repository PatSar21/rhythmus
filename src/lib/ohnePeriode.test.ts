import { describe, expect, it } from "vitest";
import { getMenues, getRecipePool } from "./content";
import { OHNE_TEXTE, blutungenSeit, ohnePeriode, ohnePeriodeNachLebensphase, rueckblick } from "./ohnePeriode";
import { terminAnlaesse } from "./terminFragen";
import { baueZyklusbericht } from "./zyklusbericht";
import { artikel } from "./wissen";
import type { PeriodLog } from "./types";

const log = (id: string, startDate: string, endDate?: string) => ({ id, startDate, endDate }) as PeriodLog;

describe("Modus ohne Periode", () => {
  it("hängt allein am Datum der Angabe", () => {
    expect(ohnePeriode({})).toBe(false);
    expect(ohnePeriode({ ohnePeriodeSeit: "2026-10-01" })).toBe(true);
  });

  it("schaltet sich mit „Menopause & danach“ ein und bleibt sonst, wie er ist", () => {
    expect(ohnePeriodeNachLebensphase("menopause", undefined, "2026-10-21")).toBe("2026-10-21");
    expect(ohnePeriodeNachLebensphase("menopause", "2026-01-01", "2026-10-21")).toBe("2026-01-01");
    expect(ohnePeriodeNachLebensphase("perimenopause", undefined, "2026-10-21")).toBeUndefined();
    expect(ohnePeriodeNachLebensphase("familie", "2026-01-01", "2026-10-21")).toBe("2026-01-01");
  });

  it("zählt nur Blutungen ab der Angabe, jüngste zuerst", () => {
    const logs = [log("a", "2025-03-01", "2025-03-05"), log("b", "2026-09-10", "2026-09-11"), log("c", "2026-10-02")];
    expect(blutungenSeit(logs, undefined)).toEqual([]);
    expect(blutungenSeit(logs, "2026-06-01").map((l) => l.id)).toEqual(["c", "b"]);
  });

  it("Rezepte ohne Phase kommen nur aus der Jahreszeit und bleiben abwechslungsreich", () => {
    const ohne = getRecipePool(null, "herbst", "mittag");
    expect(ohne.length).toBeGreaterThanOrEqual(getRecipePool("luteal", "herbst", "mittag").length);
    expect(ohne.every((r) => r.seasons.includes("herbst"))).toBe(true);
    const woche = getMenues(new Date(2026, 9, 21), 7, () => null);
    expect(woche).toHaveLength(7);
    expect(woche.every((tag) => tag.length === 3)).toBe(true);
  });

  it("der Rückblick zählt die letzten 30 Tage und lässt Blutungsstärken weg", () => {
    const heute = new Date(2026, 9, 21);
    const r = rueckblick(
      [
        { date: "2026-10-20", level: "gut" },
        { date: "2026-10-19", level: "niedrig" },
        { date: "2026-08-01", level: "niedrig" },
      ],
      [
        { date: "2026-10-20", symptoms: ["hitzewallung", "blutung_leicht"] },
        { date: "2026-10-18", symptoms: ["hitzewallung", "schlafprobleme"] },
      ],
      heute,
    );
    expect(r.energie).toEqual({ niedrig: 1, ok: 0, gut: 1 });
    expect(r.symptome).toEqual([
      ["hitzewallung", 2],
      ["schlafprobleme", 1],
    ]);
  });

  it("eine Blutung nach der Angabe wird ein Thema für den Termin, das Ausbleiben nicht", () => {
    const heute = new Date(2026, 9, 21);
    const alt = [log("a", "2025-01-01", "2025-01-05"), log("b", "2025-01-29", "2025-02-02")];
    const ids = (logs: PeriodLog[], seit?: string) =>
      terminAnlaesse(baueZyklusbericht(logs, [], "alle", heute), logs, [], "de", heute, { lifeStage: "aufbau", alter: 40, ohnePeriodeSeit: seit }).map(
        (a) => a.id,
      );
    // Ohne den Modus: ausgeblieben. Mit dem Modus: kein Anlass.
    expect(ids(alt)).toContain("periode_aus");
    expect(ids(alt, "2025-06-01")).toEqual([]);
    expect(ids([...alt, log("c", "2026-10-15", "2026-10-16")], "2025-06-01")).toContain("blutung_ohne_periode");
  });

  it("verweist auf einen Artikel, den es gibt, und hat alle Texte in drei Sprachen", () => {
    expect(artikel("nach-der-menopause")).toBeDefined();
    const schluessel = Object.keys(OHNE_TEXTE.de);
    for (const lang of ["en", "es"] as const) expect(Object.keys(OHNE_TEXTE[lang])).toEqual(schluessel);
  });
});
