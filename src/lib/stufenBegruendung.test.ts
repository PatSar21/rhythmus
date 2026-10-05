import { describe, expect, it } from "vitest";
import { PHASE_FAKTEN } from "./phaseFakten";
import { LEBENSPHASEN_FAKTEN } from "./lebensphasenFakten";
import { BELEGART, WARUM, belegZusatz } from "./stufenBegruendung";
import type { SourceId } from "./sources";
import type { Language } from "./types";

const SPRACHEN: Language[] = ["de", "en", "es"];

/** Alle eingestuften Absätze mit Schlüssel und Quellen (deutsche Fassung). */
function eingestuft(): { schluessel: string; quellen: SourceId[] }[] {
  const liste: { schluessel: string; quellen: SourceId[] }[] = [];
  for (const [phase, bloecke] of Object.entries(PHASE_FAKTEN.de))
    for (const b of bloecke) if (b.stufe) liste.push({ schluessel: `${phase}:${b.thema}`, quellen: b.quellen });
  for (const [stage, bloecke] of Object.entries(LEBENSPHASEN_FAKTEN.de))
    for (const b of bloecke) if (b.stufe) liste.push({ schluessel: `${stage}:${b.thema}`, quellen: b.quellen as SourceId[] });
  return liste;
}

/** Zahlen wie "1.051", "10,832" oder "2230" als Zahl. */
const zahl = (s: string) => Number(s.replace(/[.,]/g, ""));

describe("Begründung der Stufen", () => {
  it("jeder eingestufte Absatz hat in jeder Sprache einen Satz – und es gibt keine verwaisten", () => {
    const schluessel = eingestuft().map((e) => e.schluessel);
    for (const lang of SPRACHEN) {
      for (const k of schluessel) expect(WARUM[lang][k], `${lang} ${k}`).toBeTruthy();
      expect(Object.keys(WARUM[lang]).sort(), lang).toEqual([...schluessel].sort());
    }
  });

  it("jede Quelle eines eingestuften Absatzes hat Typ und, wo nötig, Umfang", () => {
    for (const { schluessel, quellen } of eingestuft())
      for (const id of quellen) expect(BELEGART[id], `${schluessel}: ${id}`).toBeDefined();
  });

  it("Zahlen vor „Studien“ oder „Frauen“ passen zu einer Quelle des Absatzes", () => {
    for (const { schluessel, quellen } of eingestuft()) {
      const bekannt = new Set(quellen.flatMap((id) => [BELEGART[id]?.studien, BELEGART[id]?.personen]).filter(Boolean));
      for (const m of WARUM.de[schluessel].matchAll(/(\d[\d.]*) (?:randomisierten )?(Studien|Frauen)/g)) {
        expect(bekannt.has(zahl(m[1])), `${schluessel}: „${m[0]}“`).toBe(true);
      }
    }
  });

  it("die Übersetzungen nennen dieselben Zahlen wie das Deutsche", () => {
    const zahlen = (s: string) => [...s.matchAll(/\d[\d.,]*\d|\d/g)].map((m) => zahl(m[0])).sort((a, b) => a - b);
    for (const k of Object.keys(WARUM.de)) {
      expect(zahlen(WARUM.en[k]), `en ${k}`).toEqual(zahlen(WARUM.de[k]));
      expect(zahlen(WARUM.es[k]), `es ${k}`).toEqual(zahlen(WARUM.de[k]));
    }
  });

  it("baut den Zusatz hinter dem Kurzbeleg", () => {
    expect(belegZusatz("dsouza2026", "de")).toBe("randomisierte Studie, 24 Frauen");
    expect(belegZusatz("schlie2025", "en")).toBe("systematic review, 19 studies, 279 women");
    expect(belegZusatz("woodley2020", "de")).toBe("Cochrane-Übersicht, 46 Studien, 10.832 Frauen");
    expect(belegZusatz("cochraneTimed2023", "es")).toBe("revisión Cochrane, 7 estudios, 2464 mujeres o parejas");
    expect(belegZusatz("dgeEisen", "de")).toBe("Referenzwert");
  });

  it("verspricht nichts: keine Anweisungen in den Begründungen", () => {
    for (const s of Object.values(WARUM.de)) expect(s).not.toMatch(/\b(solltest|musst|empfehlen wir)\b/);
  });
});
