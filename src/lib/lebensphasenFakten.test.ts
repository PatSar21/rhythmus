import { describe, expect, it } from "vitest";
import { LIFE_STAGES } from "./content";
import { LEBENSPHASEN_FAKTEN, LP_UNTERTITEL, PROTEIN_HINWEIS } from "./lebensphasenFakten";
import { proteinZielG } from "./nutrition";
import { SOURCES, SOURCES_BY_TOPIC } from "./sources";
import type { Language } from "./types";

const SPRACHEN: Language[] = ["de", "en", "es"];

describe("Lebensphasen-Texte", () => {
  it("nennen in allen Sprachen dieselben Themen, Einstufungen und Quellen", () => {
    for (const stage of LIFE_STAGES) {
      const de = LEBENSPHASEN_FAKTEN.de[stage.id].map((b) => [b.thema, b.stufe, b.quellen.join()]);
      for (const lang of SPRACHEN) {
        expect(LEBENSPHASEN_FAKTEN[lang][stage.id].map((b) => [b.thema, b.stufe, b.quellen.join()]), `${lang}/${stage.id}`).toEqual(de);
      }
      for (const lang of SPRACHEN) expect(LP_UNTERTITEL[lang][stage.id]).toBeTruthy();
    }
  });

  it("verweisen nur auf Quellen, die unter Training, Ernährung oder Supplemente stehen", () => {
    const sichtbar = new Set([...SOURCES_BY_TOPIC.training, ...SOURCES_BY_TOPIC.ernaehrung, ...SOURCES_BY_TOPIC.supplemente]);
    for (const texte of Object.values(LEBENSPHASEN_FAKTEN)) {
      for (const bloecke of Object.values(texte)) {
        for (const b of bloecke) {
          for (const id of b.quellen) {
            expect(SOURCES[id], id).toBeDefined();
            expect(sichtbar.has(id), id).toBe(true);
          }
        }
      }
    }
  });

  it("nennen die DGE-Werte, die die App vorher falsch hatte", () => {
    const alle = Object.values(LEBENSPHASEN_FAKTEN.de).flat().map((b) => b.text).join(" ");
    expect(alle).toContain("+250 kcal am Tag im 2. Trimester und +500 kcal im 3. Trimester");
    expect(alle).toContain("1000 mg Kalzium");
    expect(alle).toContain("an 2 oder mehr Tagen");
  });

  it("der Proteinhinweis nennt DGE und ISSN in jeder Sprache", () => {
    for (const lang of SPRACHEN) {
      expect(PROTEIN_HINWEIS[lang]).toMatch(/DGE/);
      expect(PROTEIN_HINWEIS[lang]).toMatch(/ISSN/);
    }
  });
});

describe("Proteinziel nach DGE", () => {
  it("0,8 g pro kg bei Normalgewicht", () => {
    expect(proteinZielG(60, 170, 30)).toBeCloseTo(48, 5);
  });
  it("1,0 g pro kg ab 65", () => {
    expect(proteinZielG(60, 170, 65)).toBeCloseTo(60, 5);
  });
  it("bei BMI über 25 mit dem Gewicht bei BMI 25", () => {
    // 1,70 m: BMI 25 entspricht 72,25 kg.
    expect(proteinZielG(90, 170, 30)).toBeCloseTo(0.8 * 72.25, 5);
  });
});
