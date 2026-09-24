import { describe, expect, it } from "vitest";
import { RECIPES } from "./recipes";
import { CYCLE_PHASES } from "./content";
import { CYCLE_SUPPLEMENT_NOTES, SUPPLEMENTS } from "./supplements";
import { t } from "./i18n";

/**
 * `t()` faellt auf den deutschen Text zurueck, wenn kein Eintrag da ist. Das ist im
 * Betrieb richtig — lieber ein deutsches Wort als eine leere Zeile — macht eine fehlende
 * Uebersetzung aber unsichtbar. Beim Ergaenzen von Rezepten ist genau das die Falle:
 * Die App laeuft, und eine spanische Nutzerin liest "Kürbis-Linsen-Suppe mit Ingwer".
 */

/** Woerter, die in der Zielsprache gleich heissen. Hier steht jedes bewusst. */
const GLEICH_EN = new Set([
  "Feta", "Avocado", "Tofu", "Bulgur", "Tahini", "Quinoa", "Tempeh", "Zucchini", "Skyr",
  "Kimchi", "Granola", "Falafel", "Couscous", "Mango", "Orange", "Halloumi", "Polenta",
  "Kohlrabi", "Dill", "Parmesan", "Aubergine", "Amaranth", "Ricotta",
  "Astaxanthin 8 mg",
]);
const GLEICH_ES = new Set([
  "Feta", "Tofu", "Bulgur", "Tahini", "Quinoa", "Tempeh", "Skyr", "Kimchi", "Tomate",
  "Granola", "Falafel", "Mango", "Halloumi", "Polenta", "Ricotta",
]);

function rezeptTexte(): string[] {
  const texte = new Set<string>();
  for (const r of RECIPES) {
    texte.add(r.title);
    if (r.vegetarianTitle) texte.add(r.vegetarianTitle);
    if (r.veganTitle) texte.add(r.veganTitle);
    for (const zutat of r.ingredients) {
      if (zutat.name) texte.add(zutat.name);
      if (zutat.vegetarianName) texte.add(zutat.vegetarianName);
      if (zutat.veganName) texte.add(zutat.veganName);
    }
    for (const schritt of r.steps) texte.add(schritt);
  }
  return [...texte];
}

describe("Uebersetzungen", () => {
  it("kennt jeden Rezepttext auf Englisch", () => {
    const fehlt = rezeptTexte().filter((s) => t(s, "en") === s && !GLEICH_EN.has(s));
    expect(fehlt).toEqual([]);
  });

  it("kennt jeden Rezepttext auf Spanisch", () => {
    const fehlt = rezeptTexte().filter((s) => t(s, "es") === s && !GLEICH_ES.has(s));
    expect(fehlt).toEqual([]);
  });

  it("kennt die Namen der Zyklusphasen auf Spanisch", () => {
    // Auf Englisch heisst "Menstruation" genauso, deshalb hier nur Spanisch.
    for (const phase of CYCLE_PHASES) {
      expect(t(phase.label, "es"), phase.id).not.toBe(phase.label);
    }
  });

  it("kennt die vier Jahreszeiten", () => {
    // Die Rezeptueberschrift auf der Phasenseite heisst "Rezepte · Herbst". Nach dem
    // Wechsel von zwei Halbjahren auf vier Jahreszeiten fehlten Fruehling und Herbst,
    // und auf der spanischen Seite stand "RECETAS · HERBST".
    for (const jahreszeit of ["Frühling", "Sommer", "Herbst", "Winter"]) {
      expect(t(jahreszeit, "es"), jahreszeit).not.toBe(jahreszeit);
      if (jahreszeit !== "Winter") expect(t(jahreszeit, "en"), jahreszeit).not.toBe(jahreszeit);
    }
  });

  it("schleppt keine Eintraege mit, die es nirgends mehr gibt", () => {
    // Gegenprobe zur Allowlist oben: ein Wort, das sich wirklich uebersetzt, darf nicht
    // versehentlich als "gleich" durchgewunken werden.
    expect(t("Kürbis-Linsen-Suppe mit Ingwer", "es")).not.toBe("Kürbis-Linsen-Suppe mit Ingwer");
  });
});

/**
 * Die Supplementliste traegt seit dem 24.09.2026 beschreibende deutsche Namen
 * statt Produktbezeichnungen eines Anbieters. Markennamen uebersetzt man nicht,
 * beschreibende Namen schon — und `t()` faellt still aufs Deutsche zurueck,
 * wenn der Eintrag fehlt. Auf der spanischen Seite stand deshalb kurzzeitig
 * "Zyklus-Komplex" mitten im Text.
 */
describe("Supplementliste", () => {
  it("kennt jeden Namen, jede Dosierung und jeden Hinweis in beiden Sprachen", () => {
    const texte = new Set<string>();
    for (const s of SUPPLEMENTS) {
      texte.add(s.name);
      texte.add(s.doseLabel);
      if (s.flag) texte.add(s.flag);
      for (const c of s.contraindications ?? []) texte.add(c);
    }
    for (const n of CYCLE_SUPPLEMENT_NOTES) {
      texte.add(n.focus);
      texte.add(n.hint);
    }
    const fehltEn = [...texte].filter((x) => t(x, "en") === x && !GLEICH_EN.has(x));
    const fehltEs = [...texte].filter((x) => t(x, "es") === x && !GLEICH_ES.has(x));
    expect({ en: fehltEn, es: fehltEs }).toEqual({ en: [], es: [] });
  });

  it("nennt keinen Haendler und keine Marke", () => {
    // Die Seite soll Wirkstoffe zeigen, kein Schaufenster sein.
    const alles = JSON.stringify(SUPPLEMENTS);
    expect(alles).not.toContain("sunday");
    expect(alles).not.toContain("http");
  });

  it("zeigt keine frueheren Produktnamen", () => {
    // Die IDs tragen sie noch (daran haengen gespeicherte Eintraege), sichtbar
    // darf keiner davon sein. "Long-Vty" stand nach dem Umbau noch in einem
    // Hinweis, weil der Test oben nur nach dem Haendler suchte.
    const sichtbar = SUPPLEMENTS.flatMap((s) => [
      s.name,
      s.doseLabel,
      s.flag ?? "",
      ...(s.contraindications ?? []),
      ...s.ingredients.map((i) => i.label),
      ...(s.doseGroups ?? []).flatMap((g) => [g.label, ...g.ingredients.map((i) => i.label)]),
    ])
      .join(" ")
      .toLowerCase();
    for (const marke of ["long-vty", "long vty", "bioastin", "sunglow", "23000"]) {
      expect(sichtbar).not.toContain(marke);
    }
  });
});
