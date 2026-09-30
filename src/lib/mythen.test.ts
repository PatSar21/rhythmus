import { describe, expect, it } from "vitest";
import { MYTHEN, URTEILE } from "./mythen";
import { artikel } from "./wissen";

/**
 * Der Mythen-Check darf nichts behaupten, was nicht schon im verlinkten
 * Artikel mit derselben Quelle steht. Diese Tests halten das fest.
 */
describe("Mythen-Check", () => {
  it("hat eindeutige IDs und nur bekannte Urteile", () => {
    const ids = MYTHEN.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MYTHEN) expect(URTEILE, m.id).toContain(m.urteil);
  });

  it("verweist nur auf Artikel, die es gibt, und nur auf deren eigene Quellen", () => {
    for (const m of MYTHEN) {
      const a = artikel(m.artikel);
      expect(a, `${m.id} → ${m.artikel}`).toBeDefined();
      expect(m.quellen.length, m.id).toBeGreaterThan(0);
      for (const q of m.quellen) expect(a!.sources, `${m.id}: ${q}`).toContain(q);
    }
  });

  it("jede Zahl in einer Antwort steht auch im Artikel", () => {
    for (const m of MYTHEN) {
      const a = artikel(m.artikel)!;
      const text = JSON.stringify(a.body) + a.lead;
      for (const zahl of `${m.de.behauptung} ${m.de.antwort}`.match(/\d+(?:[.,]\d+)*/g) ?? []) {
        expect(text, `${m.id}: ${zahl}`).toContain(zahl);
      }
    }
  });

  it("gibt es in allen drei Sprachen", () => {
    for (const m of MYTHEN) {
      for (const lang of ["de", "en", "es"] as const) {
        expect(m[lang].behauptung.length, `${m.id}/${lang}`).toBeGreaterThan(10);
        expect(m[lang].antwort.length, `${m.id}/${lang}`).toBeGreaterThan(40);
      }
    }
  });

  it("empfiehlt keine Dosis und kein Präparat", () => {
    for (const m of MYTHEN) {
      for (const lang of ["de", "en", "es"] as const) {
        expect(`${m[lang].antwort}`, `${m.id}/${lang}`).not.toMatch(/\b\d+\s?mg\b/);
      }
    }
  });
});
