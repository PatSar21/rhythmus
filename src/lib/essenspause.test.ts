import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ESSENSPAUSE_ARTIKEL,
  ESSENSPAUSE_TEXTE,
  LEER,
  auswerten,
  formatDauer,
  imVorschlag,
  letzteKorrigieren,
  letzteLoeschen,
  mahlzeitEintragen,
  seitLetzter,
} from "./essenspause";

const um = (tag: number, h: number, m = 0) => new Date(2026, 10, tag, h, m);

function mit(...zeiten: Date[]) {
  return zeiten.reduce((z, d) => mahlzeitEintragen(z, d, um(20, 23)), { ...LEER, an: true });
}

describe("Essenspause", () => {
  it("ist aus, bis man sie einschaltet", () => {
    expect(LEER.an).toBe(false);
  });

  it("zählt ab der letzten Mahlzeit", () => {
    const z = mit(um(10, 8), um(10, 12, 30));
    expect(seitLetzter(z, um(10, 15))).toBe(2.5 * 3600_000);
    expect(seitLetzter(LEER, um(10, 15))).toBeNull();
  });

  it("nimmt einen doppelten Tipp nicht als zweite Mahlzeit", () => {
    const z = mit(um(10, 12, 0), um(10, 12, 1));
    expect(z.mahlzeiten).toHaveLength(1);
  });

  it("vergisst Einträge nach 14 Tagen", () => {
    const z = mahlzeitEintragen(mahlzeitEintragen(LEER, um(1, 8), um(1, 9)), um(16, 8), um(16, 9));
    expect(z.mahlzeiten).toEqual([um(16, 8).toISOString()]);
  });

  it("legt eine korrigierte Uhrzeit, die heute noch käme, auf gestern", () => {
    const z = mit(um(10, 9));
    expect(letzteKorrigieren(z, "08:15", um(10, 9, 30)).mahlzeiten).toEqual([um(10, 8, 15).toISOString()]);
    expect(letzteKorrigieren(z, "22:00", um(10, 9, 30)).mahlzeiten).toEqual([um(9, 22).toISOString()]);
    expect(letzteKorrigieren(z, "quatsch", um(10, 9, 30))).toBe(z);
  });

  it("löscht nur den letzten Eintrag", () => {
    expect(letzteLoeschen(mit(um(10, 8), um(10, 13))).mahlzeiten).toEqual([um(10, 8).toISOString()]);
  });

  it("trennt Abstände am Tag von der Nacht und überspringt Lücken im Eintragen", () => {
    const z = mit(um(10, 8), um(10, 12), um(10, 18), um(11, 7), um(11, 12), um(13, 8));
    const a = auswerten(z, um(13, 20));
    expect(a.tagsueber.map((x) => x / 3600_000)).toEqual([4, 6, 5]);
    expect(a.nachts.map((x) => x / 3600_000)).toEqual([13]);
    expect(a.medianTag! / 3600_000).toBe(5);
    expect(a.medianNacht).toBeNull();
  });

  it("nennt erst ab drei Abständen einen Mittelwert", () => {
    expect(auswerten(mit(um(10, 8), um(10, 12), um(10, 18)), um(10, 20)).medianTag).toBeNull();
  });

  it("schreibt Dauern lesbar", () => {
    expect(formatDauer(3 * 3600_000 + 20 * 60_000, "de")).toBe("3 Std. 20 Min.");
    expect(formatDauer(4 * 3600_000, "en")).toBe("4 h");
    expect(formatDauer(45 * 60_000, "es")).toBe("45 min");
    expect(ESSENSPAUSE_TEXTE.de.nachts("12 Std. 50 Min.")).toBe("Über Nacht im Mittel 12 Std. 50 Min.");
    expect(ESSENSPAUSE_TEXTE.de.nachts("12 Std.")).toBe("Über Nacht im Mittel 12 Std.");
  });

  it("markiert ab 4 Stunden, ohne über 5 Stunden hinaus etwas anderes zu sagen", () => {
    expect(imVorschlag(3.9 * 3600_000)).toBe(false);
    expect(imVorschlag(4 * 3600_000)).toBe(true);
    expect(imVorschlag(9 * 3600_000)).toBe(true);
  });

  // Die Karte beschreibt einen Vorschlag, keine Anweisung (Haltung seit 27.09.2026),
  // und lobt kein längeres Fasten.
  it("formuliert in allen Sprachen als Vorschlag und ohne Druck", () => {
    for (const tx of Object.values(ESSENSPAUSE_TEXTE)) {
      const alles = Object.values(tx).filter((v) => typeof v === "string").join(" ");
      expect(alles).not.toMatch(/geschafft|Glückwunsch|Serie von|streak!|well done|enhorabuena|lograd/i);
      expect(alles).not.toMatch(/Essstörung|eating disorder|trastorno/i);
    }
    expect(ESSENSPAUSE_TEXTE.de.vorschlag).toMatch(/Vorschlag zum Ausprobieren/);
    expect(ESSENSPAUSE_TEXTE.de.vorschlag).toMatch(/nicht/);
  });

  it("verlinkt einen Artikel, den es gibt", () => {
    const wissen = JSON.parse(readFileSync(join(__dirname, "../content/wissen.json"), "utf-8")) as { articles: { slug: string }[] };
    expect(wissen.articles.some((a) => a.slug === ESSENSPAUSE_ARTIKEL)).toBe(true);
  });
});
