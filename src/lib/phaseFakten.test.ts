import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CYCLE_PHASES } from "./content";
import { t } from "./i18n";
import { PHASE_FAKTEN, eisenZaehlung, kurzbeleg, rezeptHinweis } from "./phaseFakten";
import { SOURCES, SOURCES_BY_TOPIC, quelleZeilen } from "./sources";
import type { Language } from "./types";

const SPRACHEN: Language[] = ["de", "en", "es"];

describe("Sachtexte je Phase", () => {
  it("nennen in allen Sprachen dieselben Themen, Einstufungen und Quellen", () => {
    for (const phase of CYCLE_PHASES) {
      const de = PHASE_FAKTEN.de[phase.id].map((b) => [b.thema, b.stufe, b.quellen.join()]);
      for (const lang of SPRACHEN) {
        expect(PHASE_FAKTEN[lang][phase.id].map((b) => [b.thema, b.stufe, b.quellen.join()]), `${lang}/${phase.id}`).toEqual(de);
      }
    }
  });

  it("verweisen nur auf Quellen, die es gibt und die unter der Seite stehen", () => {
    for (const lang of SPRACHEN) {
      for (const bloecke of Object.values(PHASE_FAKTEN[lang])) {
        for (const b of bloecke) {
          for (const id of b.quellen) {
            expect(SOURCES[id], id).toBeDefined();
            expect(SOURCES_BY_TOPIC.zyklus, id).toContain(id);
          }
        }
      }
    }
  });

  it("sagen beim Eisprung in jeder Sprache, dass er nicht zur Verhütung taugt", () => {
    const satz = { de: /nicht geeignet/, en: /not suitable for contraception/, es: /No sirve como método anticonceptivo/ };
    for (const lang of SPRACHEN) {
      const genau = PHASE_FAKTEN[lang].ovulation.find((b) => b.thema === "genauigkeit");
      expect(genau?.text, lang).toMatch(satz[lang]);
    }
  });

  it("kürzen Belege lesbar", () => {
    expect(kurzbeleg("dsouza2026")).toBe("D'Souza et al. 2026");
    expect(kurzbeleg("hurtova2026")).toBe("Hurtová et al. 2026");
    expect(kurzbeleg("dgeEisen")).toBe("DGE: Referenzwerte Eisen");
    expect(kurzbeleg("clevelandCycle")).not.toBe(kurzbeleg("clevelandLuteal"));
    expect(kurzbeleg("dgeEisen", "en")).toBe("DGE: iron reference values");
    expect(kurzbeleg("who2020", "es")).toBe("Guía de la OMS 2020");
  });

  it("zeigt in EN und ES keine deutschen Zusätze in Kurzbelegen und Quellenzeilen", () => {
    const DEUTSCH = /überarbeitet|Ableitung|korrigiert|Referenzwerte|Leitlinie/;
    for (const lang of ["en", "es"] as const) {
      for (const id of Object.keys(SOURCES) as (keyof typeof SOURCES)[]) {
        expect(kurzbeleg(id, lang), `${lang}/${id}`).not.toMatch(DEUTSCH);
        const z = quelleZeilen(id, lang);
        expect(`${z.authors} ${z.publisher}`, `${lang}/${id}`).not.toMatch(/überarbeitet|Ableitung|korrigiert/);
      }
    }
  });
});

describe("Kurztexte der Phasen", () => {
  it("sind ins Englische und Spanische übersetzt", () => {
    for (const phase of CYCLE_PHASES) {
      for (const text of [phase.kurz, phase.ernaehrungKurz, ...phase.lebensmittel]) {
        expect(t(text, "en"), text).not.toBe(text);
        expect(t(text, "es"), text).not.toBe(text);
      }
    }
  });
});

describe("Rezeptauswahl", () => {
  it("die Menstruationsauswahl ist wirklich überwiegend eisenreich, sonst stimmt der Satz nicht", () => {
    const z = eisenZaehlung("menstruation");
    expect(z.gesamt).toBeGreaterThan(0);
    expect(z.eisen / z.gesamt).toBeGreaterThanOrEqual(0.8);
    expect(rezeptHinweis("menstruation", "de")).toContain(`${z.eisen} von ${z.gesamt}`);
  });
});

/**
 * Was am 28.09.2026 gestrichen wurde, weil die Studienlage es nicht trägt,
 * darf nicht über eine andere Datei zurückkommen.
 */
describe("Gestrichene Anweisungen bleiben gestrichen", () => {
  const VERBOTEN = [
    /Volumen runter/,
    /PR-Versuche/,
    /beste Tag für schwere/,
    /Spitzenleistung rund um den Eisprung möglich/,
    /100–300 kcal/,
    /verstärken PMS/,
    /entzündungshemmend/,
    /Schwerste Einheiten in die Follikelphase/,
    /um ca\. 20 % reduzieren/,
    // Lebensphasen, gestrichen am 28.09.2026 (docs/lebensphasen-1.6.0-entwurf.md)
    /Krafttraining 4x\/Woche/,
    /Kalzium:? 1200/,
    /1200–1500 mg/,
    /\+300 kcal ab 2\. Trimester/,
    /Beckenboden Pflicht/,
    /6–12 Wochen Beckenboden/,
    /Jetzt intensivieren statt kürzertreten/,
  ];

  function dateien(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const pfad = join(dir, name);
      if (statSync(pfad).isDirectory()) return dateien(pfad);
      // Das Wörterbuch darf alte Einträge noch tragen; entscheidend ist, dass sie nirgends mehr benutzt werden.
      return /\.tsx?$/.test(name) && !/\.test\./.test(name) && name !== "i18n.ts" ? [pfad] : [];
    });
  }

  it("in keiner Quelldatei der App", () => {
    const funde: string[] = [];
    for (const datei of dateien(join(__dirname, ".."))) {
      const quelle = readFileSync(datei, "utf8").split("\n").filter((z) => !/^\s*(\/\/|\*|\{\/\*)/.test(z)).join("\n");
      for (const muster of VERBOTEN) if (muster.test(quelle)) funde.push(`${datei}: ${muster}`);
    }
    expect(funde).toEqual([]);
  });
});
