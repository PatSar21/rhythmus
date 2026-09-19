import { describe, expect, it } from "vitest";
import { tagesnummer, waehleAusPool } from "./mealRotation";

const POOL = ["a", "b", "c", "d", "e", "f", "g"];

function folge(pool: string[], tage: number, salt = 0, start = 20_000): string[] {
  return Array.from({ length: tage }, (_, i) => waehleAusPool(pool, start + i, salt)!);
}

describe("waehleAusPool", () => {
  it("zeigt innerhalb eines Blocks jedes Gericht genau einmal", () => {
    // Der Block beginnt bei einem Vielfachen der Pool-Laenge.
    const start = 21_000 - (21_000 % POOL.length);
    const block = folge(POOL, POOL.length, 0, start);
    expect(new Set(block).size).toBe(POOL.length);
  });

  it("wiederholt kein Gericht an zwei Tagen hintereinander, auch nicht ueber Blockgrenzen", () => {
    const lang = folge(POOL, 400);
    for (let i = 1; i < lang.length; i++) {
      expect(lang[i], `Tag ${i} wiederholt ${lang[i]}`).not.toBe(lang[i - 1]);
    }
  });

  it("liefert fuer denselben Tag immer dasselbe Gericht", () => {
    expect(waehleAusPool(POOL, 20_123, 2)).toBe(waehleAusPool(POOL, 20_123, 2));
  });

  it("koppelt die Auswahl nicht an den Wochentakt", () => {
    // Der alte Rest-Operator haette bei sieben Gerichten jeden Montag dasselbe ergeben.
    const montage = Array.from({ length: 12 }, (_, w) => waehleAusPool(POOL, 20_000 + w * 7, 0)!);
    expect(new Set(montage).size).toBeGreaterThan(3);
  });

  it("trennt die Mahlzeiten voneinander", () => {
    const fruehstueck = folge(POOL, 30, 0);
    const mittag = folge(POOL, 30, 1);
    const gleich = fruehstueck.filter((g, i) => g === mittag[i]).length;
    expect(gleich).toBeLessThan(15);
  });

  it("kommt mit einem leeren und einem einelementigen Pool klar", () => {
    expect(waehleAusPool([], 5, 0)).toBeUndefined();
    expect(waehleAusPool(["nur eins"], 5, 0)).toBe("nur eins");
  });
});

describe("tagesnummer", () => {
  it("zaehlt lokale Kalendertage, nicht UTC-Tage", () => {
    // Kurz nach Mitternacht deutscher Zeit ist es in UTC noch der Vortag. Der alte
    // Weg ueber date.getTime() haette hier noch das Essen von gestern gezeigt.
    const kurzNachMitternacht = new Date(2026, 8, 17, 0, 30);
    const mittags = new Date(2026, 8, 17, 12, 0);
    expect(tagesnummer(kurzNachMitternacht)).toBe(tagesnummer(mittags));
  });

  it("zaehlt von Tag zu Tag genau eins hoch", () => {
    expect(tagesnummer(new Date(2026, 8, 18)) - tagesnummer(new Date(2026, 8, 17))).toBe(1);
  });
});
