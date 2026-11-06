import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MONATS_EXPERIMENTE, MINDESTZAHL, ZUFALL_JA } from "./monatsExperiment";

// Die statischen Seiten „Monats-Experimente“ (seo/build-experimente.py) sind eigene
// Daten für Suchmaschinen und KI-Antworten. Fehlt ein Experiment, weil das Skript
// nicht neu lief, oder erscheint ein Endstand ohne den Zufallswert daneben, wäre
// die Seite unvollständig oder irreführend.
const wurzel = join(__dirname, "../..");
const seiten = {
  de: "public/monats-experimente/index.html",
  en: "public/en/monthly-experiments/index.html",
  es: "public/es/experimentos-del-mes/index.html",
} as const;

describe("Seiten Monats-Experimente", () => {
  for (const [lang, pfad] of Object.entries(seiten)) {
    const html = readFileSync(join(wurzel, pfad), "utf-8");

    it(`${lang}: enthält jedes Experiment mit Studienlage`, () => {
      for (const m of MONATS_EXPERIMENTE) {
        expect(html, m.id).toContain(`id="${m.id}"`);
        const satz = m.wissen[lang as "de" | "en" | "es"].slice(0, 40);
        expect(html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"'), m.id).toContain(satz);
      }
    });

    it(`${lang}: nennt die Zufallswerte und zeigt Endstände nur ab der Mindestzahl`, () => {
      expect(html).toContain(String(ZUFALL_JA.deutlich));
      for (const m of MONATS_EXPERIMENTE) {
        const block = html.split(`id="${m.id}"`)[1]?.split("</section>")[0] ?? "";
        if (m.abschluss && m.abschluss.n >= MINDESTZAHL) {
          expect(block, m.id).toContain(`${ZUFALL_JA.von}–${ZUFALL_JA.bis}`);
        } else {
          expect(block, m.id).not.toMatch(/\d+ %\./);
        }
      }
    });
  }
});
