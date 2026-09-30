import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

/**
 * Jeder woertliche Text, der im Quelltext durch `t("…", lang)` laeuft, braucht
 * einen Eintrag auf Englisch und Spanisch. `t()` faellt still aufs Deutsche
 * zurueck – eine fehlende Uebersetzung sieht man also erst, wenn eine
 * spanische Nutzerin einen deutschen Satz liest. Und weil der deutsche Satz
 * selbst der Schluessel ist, reicht schon ein geaendertes Komma.
 *
 * Erfasst werden nur Aufrufe mit einem einzigen Zeichenketten-Literal; bei
 * Variablen kann ein Test den Text nicht kennen.
 */

/** Woerter, die in der Zielsprache gleich lauten. */
const GLEICH = new Set(["Auto", "kg", "kcal", "Start", "Features", "Training", "Training:", "Version", "Vegan", "BMI", "Omega-3", "Menstruation", "Ovulation", "Supps", "Rhythmus", "Impressum", "Kreatin", "Name", "optional", "Details"]);

function dateien(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const pfad = join(dir, name);
    if (statSync(pfad).isDirectory()) return dateien(pfad);
    return /\.tsx?$/.test(name) && !/\.test\./.test(name) ? [pfad] : [];
  });
}

function literale(): string[] {
  const texte = new Set<string>();
  const muster = /\bt\(\s*"((?:[^"\\]|\\.)*)"\s*,/g;
  for (const datei of dateien(join(__dirname, ".."))) {
    const quelle = readFileSync(datei, "utf8");
    for (const treffer of quelle.matchAll(muster)) texte.add(JSON.parse(`"${treffer[1]}"`));
  }
  return [...texte];
}

describe("Uebersetzungen im Quelltext", () => {
  const texte = literale();

  it("findet ueberhaupt Texte (sonst prueft der Test nichts)", () => {
    expect(texte.length).toBeGreaterThan(300);
  });

  it("jeder Text hat einen englischen Eintrag", () => {
    expect(texte.filter((s) => t(s, "en") === s && !GLEICH.has(s))).toEqual([]);
  });

  it("jeder Text hat einen spanischen Eintrag", () => {
    expect(texte.filter((s) => t(s, "es") === s && !GLEICH.has(s))).toEqual([]);
  });
});
