import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HELP_CONTENT } from "./helpContent";

// Die statischen FAQ-Seiten (seo/build-faq.py) sind eine Kopie der Hilfe aus
// helpContent.ts, gebaut für Crawler ohne JavaScript. Ändert sich eine Frage in
// der App und das Skript läuft nicht erneut, stünde online ein alter Stand.
// Dieser Test fängt das ab: Jede Frage und Antwort muss auf der Seite stehen,
// im sichtbaren Text und in der FAQPage-Auszeichnung.
const wurzel = join(__dirname, "../..");
const seiten = {
  de: "public/haeufige-fragen/index.html",
  en: "public/en/faq/index.html",
  es: "public/es/preguntas-frecuentes/index.html",
} as const;

function ohneEntities(s: string): string {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

describe("Statische FAQ-Seiten", () => {
  for (const [lang, pfad] of Object.entries(seiten) as [keyof typeof seiten, string][]) {
    it(`${lang}: enthält jede Frage und Antwort aus helpContent.ts`, () => {
      const html = readFileSync(join(wurzel, pfad), "utf-8");
      const text = ohneEntities(html);
      const ld = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1] ?? "{}";
      const daten = JSON.parse(ld) as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };

      const faq = HELP_CONTENT[lang].faq;
      expect(daten.mainEntity).toHaveLength(faq.length);
      faq.forEach((item, i) => {
        expect(text).toContain(item.q);
        expect(text).toContain(item.a);
        expect(daten.mainEntity[i].name).toBe(item.q);
        expect(daten.mainEntity[i].acceptedAnswer.text.startsWith(item.a.trim())).toBe(true);
      });
    });
  }
});
